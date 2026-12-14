import mongoose from 'mongoose';

export const PROPERTY_TYPES = ['Apartment', 'Villa', 'Cabin', 'Beach house', 'Farm stay'];

const propertySchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    description: { type: String, required: true },
    city: { type: String, required: true, trim: true },
    country: { type: String, default: 'India', trim: true },
    type: { type: String, enum: PROPERTY_TYPES, default: 'Apartment' },
    pricePerNight: { type: Number, required: true, min: 1 },
    maxGuests: { type: Number, default: 2, min: 1 },
    bedrooms: { type: Number, default: 1, min: 0 },
    bathrooms: { type: Number, default: 1, min: 0 },
    amenities: [String],
    images: [String],
    host: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  },
  { timestamps: true }
);

export default mongoose.model('Property', propertySchema);
