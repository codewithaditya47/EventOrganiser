const express = require("express");
const { identifyUser, Admin } = require("../middlewares/Auth.middleware");
const { sendBookingOTP, bookEvent, confirmBooking, getMyBookings, cancelBooking } = require("../controllers/BookingController");

const BookingRouter = express.Router();

BookingRouter.post("/send-otp", identifyUser, sendBookingOTP);
BookingRouter.post("/book", identifyUser, bookEvent);
BookingRouter.post("/confirm/:id", identifyUser, Admin, confirmBooking);
BookingRouter.get("/my-bookings", identifyUser, getMyBookings);
BookingRouter.delete("/cancel/:id", identifyUser, cancelBooking);

module.exports = BookingRouter;