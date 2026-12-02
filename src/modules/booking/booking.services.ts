import pool from "../../config/db";
import AppError from "../../utils/AppError";
 

interface CreateBookingPayload {
  event_id: number;
  tickets_booked: number;
}

const createBookingService = async (
  attendeeId: number,
  payload: CreateBookingPayload
) => {
  const { event_id, tickets_booked } = payload;

  if (!event_id || !tickets_booked || tickets_booked <= 0) {
    throw new AppError(
      "event_id and a positive tickets_booked value are required",
      400
    );
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

    const eventResult = await client.query(
      `SELECT * FROM events WHERE id = $1 FOR UPDATE`,
      [event_id]
    );
    const event = eventResult.rows[0];

    if (!event) {
      throw new AppError("Event not found", 404);
    }

    if (Number(event.organizer_id) === Number(attendeeId)) {
      throw new AppError(
        "Forbidden: Organizers cannot book their own events",
        403
      );
    }

    if (new Date(event.date) < new Date()) {
      throw new AppError(
        "Cannot book tickets for an event that has already passed",
        400
      );
    }

    if (event.available_seats < tickets_booked) {
      throw new AppError("Sold Out / Insufficient seats available", 400);
    }

    const totalPrice = (Number(event.price) * tickets_booked).toFixed(2);

    await client.query(
      `UPDATE events 
       SET available_seats = available_seats - $1, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $2`,
      [tickets_booked, event_id]
    );

    const bookingResult = await client.query(
      `INSERT INTO bookings (event_id, attendee_id, tickets_booked, total_price, status)
       VALUES ($1, $2, $3, $4, 'confirmed')
       RETURNING *`,
      [event_id, attendeeId, tickets_booked, totalPrice]
    );

    await client.query("COMMIT");
    return bookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};


const getUserBookingsService = async (attendeeId:number)=> {
     const query = `
    SELECT 
      b.id,
      b.tickets_booked,
      b.total_price,
      b.status,
      b.created_at,
      json_build_object(
        'id', e.id,
        'title', e.title,
        'date', e.date,
        'location', e.location
      ) AS event
    FROM bookings b
    INNER JOIN events e ON b.event_id = e.id
    WHERE b.attendee_id = $1
    ORDER BY b.created_at DESC
  `;

  const result = await pool.query(query, [attendeeId]);
  return result.rows;
};


const cancelBookingService = async (bookingId: number, userId: number) => {
 
  if (!bookingId || isNaN(bookingId) || bookingId <= 0) {
    throw new AppError("Invalid booking ID", 400);
  }

  const client = await pool.connect();

  try {
    await client.query("BEGIN");

   
    const bookingResult = await client.query(
      `SELECT b.*, e.date AS event_date 
       FROM bookings b
       INNER JOIN events e ON b.event_id = e.id
       WHERE b.id = $1 
       FOR UPDATE OF b, e`,
      [bookingId]
    );

    const booking = bookingResult.rows[0];

   
    if (!booking) {
      throw new AppError("Booking not found", 404);
    }

   
    if (Number(booking.attendee_id) !== Number(userId)) {
      throw new AppError(
        "Forbidden: You are not authorized to cancel this booking",
        403
      );
    }

 
    if (booking.status === "cancelled") {
      throw new AppError("Booking is already cancelled", 409);
    }

    
    if (new Date(booking.event_date) < new Date()) {
      throw new AppError(
        "Cannot cancel booking after the event has already started or passed",
        400
      );
    }

   
    const updatedBookingResult = await client.query(
      `UPDATE bookings 
       SET status = 'cancelled', updated_at = CURRENT_TIMESTAMP 
       WHERE id = $1 
       RETURNING *`,
      [bookingId]
    );

    
    await client.query(
      `UPDATE events 
       SET available_seats = available_seats + $1, updated_at = CURRENT_TIMESTAMP 
       WHERE id = $2`,
      [booking.tickets_booked, booking.event_id]
    );

    await client.query("COMMIT");
    return updatedBookingResult.rows[0];
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
};


export const bookingServices ={
  createBookingService,
   getUserBookingsService,
   cancelBookingService
} 