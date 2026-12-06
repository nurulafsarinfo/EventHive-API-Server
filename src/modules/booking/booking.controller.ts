import type { Request, Response, NextFunction } from "express";
import { bookings_service } from "./booking.service";
import send_response from "../../utils/sendResponse";

const create_booking = async (req: Request, res: Response, next: NextFunction) => {
    try {
        const user_id = req.user.id;
        const result = await bookings_service.create_booking_intodb(req.body, user_id)

        send_response(res, {
            status: 201,
            success: true,
            message: "Tickets booked successfully",
            data: result
        })
        
    } catch (error) {
        next(error)
    }
}

export const bookings_controller = {
    create_booking
}