import pool from "../../config/db";
import AppError from "../../utils/AppError";

const serviceHandler = async (payload:any,organizerId:number) => {
  
      const {title,description,category,date,location,total_seats,price} = payload;

      const query = `
      INSERT INTO events(
      title, 
      description, 
      category, 
      date, 
      location, 
      total_seats, 
      available_seats, 
      price, 
      organizer_id
      )

     VALUES($1,$2,$3,$4,$5,$6,$7,$8,$9)
       RETURNING *
      `

      const value = [
    title,
    description,
    category,
    date,
    location,
    total_seats,
    total_seats,
    price,
    organizerId
    ];

     const events = await pool.query(query,value);

     return events;

}


const getAllEvent = async () => {

      const findUser = await pool.query(`
         SELECT * FROM events
        `)

        return findUser;
}


const signleFromService = async (id:number) => {

      const event = await pool.query(`
        
        SELECT e.id,
              e.title,
              e.description,
              e.category,
              e.date,
              e.location,
              e.total_seats,
              e.available_seats,
              e.price,
              e.organizer_id,
        json_build_object(
        'id',u.id,
        'name',u.name,
        'email',u.email
        ) AS organizer,
        e.created_at,
        e.updated_at
      FROM events e join
      users u ON e.organizer_id = u.id
      WHERE e.id=$1
        `,[id]);

   return event;
}



const updateEventService = async (
  eventId: number,
  organizerId: number,
  payload: Record<string, any>
) => {

  const ALLOWED_FIELDS = [
  "title",
  "description",
  "category",
  "date",
  "location",
  "total_seats",
  "price",
];
  
  const eventResult = await pool.query(`SELECT * FROM events WHERE id = $1`, [eventId]);
  const existingEvent = eventResult.rows[0];

  if (!existingEvent) {
    throw new AppError("Event not found",404);
  }

  if (existingEvent.organizer_id !== organizerId) {
    throw new AppError("Forbidden: You are not the owner of this event",403)
  }

 
  const updates: Record<string, any> = {};
  for (const key of ALLOWED_FIELDS) {
    if (payload[key] !== undefined) {
      updates[key] = payload[key];
    }
  }

  if (Object.keys(updates).length === 0) {
    throw new AppError("At least one valid field is required to update",400)
  }

  
  if (updates.total_seats !== undefined) {
    const soldResult = await pool.query(
      `SELECT COALESCE(SUM(tickets_booked), 0)::int AS sold 
       FROM bookings 
       WHERE event_id = $1 AND status = 'confirmed'`,
      [eventId]
    );

    const soldTickets: number = soldResult.rows[0].sold;
    const newAvailableSeats = updates.total_seats - soldTickets;

    if (newAvailableSeats < 0) {
      throw new AppError(`total_seats cannot be lower than already sold tickets (${soldTickets})`,400)     
    }

    updates.available_seats = newAvailableSeats;
  }

  
  const setClauses: string[] = [];
  const values: any[] = [];
  let paramIndex = 1;

  for (const [key, value] of Object.entries(updates)) {
    setClauses.push(`${key} = $${paramIndex}`);
    values.push(value);
    paramIndex++;
  }

 
  setClauses.push(`updated_at = CURRENT_TIMESTAMP`);

  
  values.push(eventId);

  const query = `
    UPDATE events
    SET ${setClauses.join(", ")}
    WHERE id = $${paramIndex}
    RETURNING *
  `;

  const updatedResult = await pool.query(query, values);
  return updatedResult.rows[0];
};



const deleteEventService = async (eventId: number, organizerId: number) => {
  if (!eventId || isNaN(eventId) || eventId <= 0) {
    throw new AppError("Invalid event ID", 400);
  }

  const eventResult = await pool.query(`SELECT * FROM events WHERE id = $1`, [
    eventId,
  ]);
  const event = eventResult.rows[0];

 
  if (!event) {
    throw new AppError("Event not found", 404);
  }

  if (Number(event.organizer_id) !== Number(organizerId)) {
    throw new AppError(
      "Forbidden: You are not the owner of this event",
      403
    );
  }

  const confirmedBookingsResult = await pool.query(
    `SELECT 1 FROM bookings WHERE event_id = $1 AND status = 'confirmed' LIMIT 1`,
    [eventId]
  );

  if (confirmedBookingsResult.rowCount && confirmedBookingsResult.rowCount > 0) {
    throw new AppError(
      "Cannot delete event with confirmed bookings",
      400
    );
  }

  await pool.query(`DELETE FROM events WHERE id = $1`, [eventId]);

  return null;
};


 export const serviceAccess = {
   serviceHandler,
   getAllEvent,
   signleFromService,
  updateEventService,
  deleteEventService
 }

