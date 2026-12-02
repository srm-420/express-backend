
import type { Request, Response } from "express";
import  { bookingServices } from "./booking.services";

const createBookingController = async (req: Request, res: Response) => {
  try {
    const attendeeId = Number(req.user?.id);
    const booking = await bookingServices.createBookingService(attendeeId, req.body);

    return res.status(201).json({
      success: true,
      message: "Tickets booked successfully",
      data: booking,
    });
  } catch (error: any) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};


const getAllbook = async (req:Request,res:Response) => {
    try {
    const attendeeId = Number(req.user?.id);
    const bookings = await bookingServices.getUserBookingsService(attendeeId);

    return res.status(200).json({
      success: true,
      message: "Bookings retrieved successfully",
      data: bookings,
    });
  } catch (error: any) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
}

const cancelBookingController = async (req: Request, res: Response) => {
  try {
    const bookingId = Number(req.params.id);
    const userId = Number(req.user?.id);

    const cancelledBooking = await bookingServices.cancelBookingService(
      bookingId,
      userId
    );

    return res.status(200).json({
      success: true,
      message: "Booking cancelled successfully",
      data: cancelledBooking,
    });
  } catch (error: any) {
    return res.status(error.statusCode || 500).json({
      success: false,
      message: error.message || "Internal server error",
    });
  }
};


export const controllers = {
    createBookingController,
    getAllbook,
    cancelBookingController
};