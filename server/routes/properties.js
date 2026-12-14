import { Router } from 'express';
import Property from '../models/Property.js';
import Booking from '../models/Booking.js';
import { protect } from '../middleware/auth.js';
import upload, { imageUrls } from '../middleware/upload.js';

const router = Router();
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const fields = (b) => ({
  title: b.title,
  description: b.description,
  city: b.city,
  country: b.country || 'India',
  type: b.type,
  pricePerNight: Number(b.pricePerNight),
  maxGuests: Number(b.maxGuests) || 1,
  bedrooms: Number(b.bedrooms) || 0,
  bathrooms: Number(b.bathrooms) || 1,
  amenities: (b.amenities || '').split(',').map((a) => a.trim()).filter(Boolean),
});

// Search + filters (location, type, price, guests, bedrooms, available dates)
router.get('/', async (req, res) => {
  const { location, type, minPrice, maxPrice, guests, bedrooms, checkIn, checkOut, sort } = req.query;
  const q = {};
  if (location) {
    const rx = new RegExp(esc(location), 'i');
    q.$or = [{ city: rx }, { country: rx }, { title: rx }];
  }
  if (type) q.type = type;
  if (minPrice || maxPrice) {
    q.pricePerNight = {};
    if (minPrice) q.pricePerNight.$gte = Number(minPrice);
    if (maxPrice) q.pricePerNight.$lte = Number(maxPrice);
  }
  if (guests) q.maxGuests = { $gte: Number(guests) };
  if (bedrooms) q.bedrooms = { $gte: Number(bedrooms) };
  if (checkIn && checkOut) {
    const taken = await Booking.find({
      status: 'confirmed',
      checkIn: { $lt: new Date(checkOut) },
      checkOut: { $gt: new Date(checkIn) },
    }).distinct('property');
    q._id = { $nin: taken };
  }
  const order = { priceAsc: { pricePerNight: 1 }, priceDesc: { pricePerNight: -1 } }[sort] || { createdAt: -1 };
  res.json(await Property.find(q).sort(order).populate('host', 'name'));
});

router.get('/mine', protect, async (req, res) => {
  res.json(await Property.find({ host: req.user._id }).sort({ createdAt: -1 }));
});

router.get('/:id', async (req, res) => {
  const p = await Property.findById(req.params.id).populate('host', 'name');
  if (!p) return res.status(404).json({ message: 'Listing not found.' });
  res.json(p);
});

// Dates already reserved, used by the booking widget
router.get('/:id/availability', async (req, res) => {
  const booked = await Booking.find({ property: req.params.id, status: 'confirmed', checkOut: { $gt: new Date() } })
    .select('checkIn checkOut -_id')
    .sort({ checkIn: 1 });
  res.json(booked);
});

router.post('/', protect, upload.array('images', 6), async (req, res) => {
  const images = await imageUrls(req.files);
  const p = await Property.create({ ...fields(req.body), images, host: req.user._id });
  res.status(201).json(p);
});

const ownProperty = async (req, res) => {
  const p = await Property.findById(req.params.id);
  if (!p) return res.status(404).json({ message: 'Listing not found.' }) && null;
  if (String(p.host) !== String(req.user._id)) return res.status(403).json({ message: 'You can only change your own listings.' }) && null;
  return p;
};

router.put('/:id', protect, upload.array('images', 6), async (req, res) => {
  const p = await ownProperty(req, res);
  if (!p) return;
  let keep = p.images;
  if (req.body.keepImages) keep = JSON.parse(req.body.keepImages);
  const added = await imageUrls(req.files);
  Object.assign(p, fields(req.body), { images: [...keep, ...added] });
  await p.save();
  res.json(p);
});

router.delete('/:id', protect, async (req, res) => {
  const p = await ownProperty(req, res);
  if (!p) return;
  await Booking.deleteMany({ property: p._id });
  await p.deleteOne();
  res.json({ message: 'Listing deleted.' });
});

export default router;
