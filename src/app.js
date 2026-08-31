const express = require("express");
const app = express();
const cookieParser = require("cookie-parser");
const cors = require("cors");
const AuthRouter = require("./routes/auth.routes");
const EventRouter = require("./routes/event.routes");
const BookingRouter = require("./routes/booking.routes");

app.use(cors({
    origin: true, // Allow any origin in dev or specify frontend URL
    credentials: true
}));

app.use(express.json());
app.use(cookieParser());

app.use("/api/auth", AuthRouter);
app.use("/api/events", EventRouter);
app.use("/api/bookings", BookingRouter);

module.exports = app;
