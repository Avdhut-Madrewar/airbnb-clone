import { Router } from 'express';
import Booking from '../models/Booking.js';
import Property from '../models/Property.js';
import { protect } from '../middleware/auth.js';

const router = Router();
const DAY = 864e5;

router.post('/', protect, async (req, res) => {
  const { propertyId, checkIn, checkOut, guests = 1 } = req.body;
  const property = await Property.findById(propertyId);
  if (!property) return res.status(404).json({ message: 'Listing not found.' });

  const start = new Date(checkIn);
  const end = new Date(checkOut);
  const today = new Date(new Date().toDateString());
  if (isNaN(start) || isNaN(end)) return res.status(400).json({ message: 'Choose check-in and check-out dates.' });
  if (start < today) return res.status(400).json({ message: 'Check-in cannot be in the past.' });
  if (end <= start) return res.status(400).json({ message: 'Check-out must be after check-in.' });
  if (Number(guests) > property.maxGuests) return res.status(400).json({ message: `This place sleeps up to ${property.maxGuests} guests.` });
  if (String(property.host) === String(req.user._id)) return res.status(400).json({ message: 'You cannot book your own listing.' });

  // Availability check: any confirmed booking that overlaps the requested range
  const clash = await Booking.findOne({
    property: property._id,
    status: 'confirmed',
    checkIn: { $lt: end },
    checkOut: { $gt: start },
  });
  if (clash) return res.status(409).json({ message: 'Those dates are no longer available. Try different dates.' });

  const nights = Math.round((end - start) / DAY);
  const booking = await Booking.create({
    property: property._id,
    guest: req.user._id,
    checkIn: start,
    checkOut: end,
    guests: Number(guests),
    totalPrice: nights * property.pricePerNight,
  });
  res.status(201).json(booking);
});

// Trips I booked
router.get('/mine', protect, async (req, res) => {
  res.json(await Booking.find({ guest: req.user._id }).sort({ checkIn: -1 }).populate('property', 'title city images pricePerNight'));
});

// Reservations on my listings
router.get('/hosting', protect, async (req, res) => {
  const mine = await Property.find({ host: req.user._id }).distinct('_id');
  res.json(
    await Booking.find({ property: { $in: mine } })
      .sort({ checkIn: -1 })
      .populate('property', 'title city')
      .populate('guest', 'name email')
  );
});

router.patch('/:id/cancel', protect, async (req, res) => {
  const b = await Booking.findById(req.params.id).populate('property', 'host');
  if (!b) return res.status(404).json({ message: 'Booking not found.' });
  const allowed = [String(b.guest), String(b.property.host)].includes(String(req.user._id));
  if (!allowed) return res.status(403).json({ message: 'You cannot cancel this booking.' });
  b.status = 'cancelled';
  await b.save();
  res.json(b);
});

export default router;
