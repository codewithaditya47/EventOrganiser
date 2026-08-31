const Booking = require('../models/Bookings');
const Event = require('../models/Events');
const OTP = require('../models/OTP');
const { sendBookingEmail, SendOTPEmail } = require('../utils/email');

const generateOTP = () => Math.floor(100000 + Math.random() * 900000).toString();

exports.sendBookingOTP = async (req, res) => {
    try {
        const otp = generateOTP();
        await OTP.findOneAndDelete({ email: req.user.email, action: 'event-booking' });
        await OTP.create({ email: req.user.email, otp, action: 'event-booking' });
        await SendOTPEmail(req.user.email, otp, 'event-booking');
        res.json({ message: 'OTP sent successfully to your email' });
    } catch (error) {
        console.error("sendBookingOTP error:", error);
        res.status(500).json({ message: 'Error sending OTP', error: error.message });
    }
};

exports.bookEvent = async (req, res) => {
    try {
        const { eventId, otp } = req.body;

        // Verify OTP explicitly before proceeding
        const validOTP = await OTP.findOne({ email: req.user.email, otp, action: 'event-booking' });
        if (!validOTP) {
            return res.status(400).json({ message: 'Invalid or expired OTP for booking' });
        }

        const event = await Event.findById(eventId);
        if (!event) return res.status(404).json({ message: 'Event not found' });
        if (event.availableSeats !== undefined && event.availableSeats <= 0) {
            return res.status(400).json({ message: 'No seats available' });
        }

        const existingBooking = await Booking.findOne({ userId: req.user.id, eventId });
        if (existingBooking && existingBooking.status !== 'cancelled') {
            return res.status(400).json({ message: 'You have already booked or have a pending booking for this event.' });
        }

        const booking = await Booking.create({
            userId: req.user.id,
            eventId,
            status: 'pending',
            paymentStatus: 'not paid',
            amount: event.price || 0
        });

        await OTP.deleteOne({ _id: validOTP._id }); // cleanup

        res.status(201).json({ message: 'Booking request submitted successfully', booking });
    } catch (error) {
        console.error("bookEvent error:", error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

exports.confirmBooking = async (req, res) => {
    try {
        const { paymentStatus } = req.body; // 'paid' or 'not paid'
        const booking = await Booking.findById(req.params.id).populate('userId').populate('eventId');
        if (!booking) return res.status(404).json({ message: 'Booking not found' });

        if (booking.status === 'confirmed') return res.status(400).json({ message: 'Booking is already confirmed' });

        const event = await Event.findById(booking.eventId._id);
        if (event.availableSeats !== undefined && event.availableSeats <= 0) {
            return res.status(400).json({ message: 'No seats available to confirm this booking' });
        }

        booking.status = 'confirmed';
        booking.paymentStatus = paymentStatus || 'paid';
        await booking.save();

        if (event.availableSeats !== undefined && event.availableSeats > 0) {
            event.availableSeats -= 1;
            await event.save();
        }

        // Send confirmation email
        if (booking.userId && booking.userId.email) {
            try {
                await sendBookingEmail(booking.userId.email, booking.userId.name || 'User', booking.eventId.title);
            } catch (err) {
                console.error("Failed to send booking confirmation email:", err);
            }
        }

        res.json({ message: 'Booking confirmed successfully', booking });
    } catch (error) {
        console.error("confirmBooking error:", error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

exports.getMyBookings = async (req, res) => {
    try {
        const bookings = req.user.role === 'admin'
            ? await Booking.find().populate('eventId').populate('userId', 'name email phone').sort({ createdAt: -1 })
            : await Booking.find({ userId: req.user.id }).populate('eventId').sort({ createdAt: -1 });
        res.json({ bookings });
    } catch (error) {
        console.error("getMyBookings error:", error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};

exports.cancelBooking = async (req, res) => {
    try {
        const booking = await Booking.findById(req.params.id);
        if (!booking) return res.status(404).json({ message: 'Booking not found' });
        if (booking.userId.toString() !== req.user.id && req.user.role !== 'admin') {
            return res.status(403).json({ message: 'Not authorized' });
        }
        if (booking.status === 'cancelled') return res.status(400).json({ message: 'Already cancelled' });

        const wasConfirmed = booking.status === 'confirmed';

        booking.status = 'cancelled';
        await booking.save();

        if (wasConfirmed) {
            const event = await Event.findById(booking.eventId);
            if (event && event.availableSeats !== undefined) {
                event.availableSeats += 1;
                await event.save();
            }
        }

        res.json({ message: 'Booking cancelled successfully' });
    } catch (error) {
        console.error("cancelBooking error:", error);
        res.status(500).json({ message: 'Server Error', error: error.message });
    }
};