import 'dotenv/config';
import mongoose from 'mongoose';
import User from './models/User.js';
import Property from './models/Property.js';
import Booking from './models/Booking.js';

const img = (s) => [1, 2, 3].map((n) => `https://picsum.photos/seed/${s}${n}/900/650`);

const homes = [
  ['Sea-facing studio near Calangute', 'Goa', 'Beach house', 3200, 2, 1, ['WiFi', 'AC', 'Kitchen', 'Beach access'], 'goa1'],
  ['Heritage villa with private pool', 'Udaipur', 'Villa', 9800, 8, 4, ['WiFi', 'Pool', 'Kitchen', 'Parking'], 'udr'],
  ['Cedar cabin above the valley', 'Manali', 'Cabin', 4500, 4, 2, ['Fireplace', 'WiFi', 'Mountain view'], 'mnl'],
  ['Modern 2BHK in Koregaon Park', 'Pune', 'Apartment', 3800, 4, 2, ['WiFi', 'AC', 'Kitchen', 'Gym'], 'pune'],
  ['Farm stay among mango orchards', 'Ratnagiri', 'Farm stay', 2600, 6, 3, ['Home-cooked meals', 'Parking', 'Garden'], 'rtg'],
  ['Lakeview apartment, old city', 'Udaipur', 'Apartment', 3500, 3, 1, ['WiFi', 'AC', 'Rooftop'], 'lake'],
  ['Backwater cottage', 'Alleppey', 'Cabin', 5200, 4, 2, ['Boat rides', 'WiFi', 'Breakfast'], 'alp'],
  ['Bandra loft with sea breeze', 'Mumbai', 'Apartment', 6400, 3, 1, ['WiFi', 'AC', 'Workspace'], 'bom'],
];

await mongoose.connect(process.env.MONGO_URI);
await Promise.all([User.deleteMany(), Property.deleteMany(), Booking.deleteMany()]);

const host = await User.create({ name: 'Demo Host', email: 'host@stayly.dev', password: 'password123' });
await User.create({ name: 'Demo Guest', email: 'guest@stayly.dev', password: 'password123' });

await Property.insertMany(
  homes.map(([title, city, type, price, guests, bedrooms, amenities, seed]) => ({
    title,
    city,
    type,
    pricePerNight: price,
    maxGuests: guests,
    bedrooms,
    bathrooms: Math.max(1, Math.ceil(bedrooms / 2)),
    amenities,
    images: img(seed),
    description: `${title}. A calm, well-kept place in ${city} with everything you need for a comfortable stay. Your host lives nearby and can help with local tips, pickups and late check-ins.`,
    host: host._id,
  }))
);

console.log('Seeded 8 listings. Logins: host@stayly.dev / guest@stayly.dev (password123)');
await mongoose.disconnect();
