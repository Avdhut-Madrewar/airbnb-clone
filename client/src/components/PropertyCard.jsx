import { Link } from 'react-router-dom';
import { money } from '../api.js';

export default function PropertyCard({ p }) {
  return (
    <Link to={`/property/${p._id}`} className="group block">
      <div className="aspect-[4/3] overflow-hidden rounded-2xl bg-mist">
        {p.images?.[0] ? (
          <img src={p.images[0]} alt={p.title} loading="lazy" className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
        ) : (
          <div className="h-full grid place-items-center text-sea/60 text-sm">No photos yet</div>
        )}
      </div>
      <div className="pt-3">
        <div className="flex justify-between gap-2">
          <h3 className="font-bold leading-snug">{p.title}</h3>
        </div>
        <p className="text-sm text-ink/60">{p.type} in {p.city} · up to {p.maxGuests} guests</p>
        <p className="mt-1"><span className="font-bold">{money(p.pricePerNight)}</span> <span className="text-sm text-ink/60">per night</span></p>
      </div>
    </Link>
  );
}
