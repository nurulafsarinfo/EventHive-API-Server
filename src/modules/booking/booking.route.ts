import { Router } from "express";
import { bookings_controller } from "./booking.controller";
import validate_request from "../../middleware/validate_request";
import { create_booking_validation } from "./booking.validation";
import auth from "../../middleware/auth";

const router = Router();

router.post("/", auth("attendee", "organizer"), validate_request(create_booking_validation), bookings_controller.create_booking)

export const bookings_router = router;