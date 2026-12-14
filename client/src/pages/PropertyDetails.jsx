import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { day, errMsg, money, nightsBetween, today } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function PropertyDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const nav = useNavigate();
  const [p, setP] = useState(null);
  const [booked, setBooked] = useState([]);
  const [form, setForm] = useState({ checkIn: '', checkOut: '', guests: 1 });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get(`/properties/${id}`).then((r) => setP(r.data)).catch((e) => setError(errMsg(e)));
    api.get(`/properties/${id}/availability`).then((r) => setBooked(r.data)).catch(() => {});
  }, [id]);

  const nights = nightsBetween(form.checkIn, form.checkOut);
  // Client-side availability check; the server re-checks on booking
  const clash = useMemo(
    () => nights > 0 && booked.some((b) => new Date(b.checkIn) < new Date(form.checkOut) && new Date(b.checkOut) > new Date(form.checkIn)),
    [booked, form, nights]
  );

  if (!p) return <p className="p-10 text-center text-ink/60">{error || 'Loading…'}</p>;

  const reserve = async () => {
    if (!user) return nav('/login', { state: { from: `/property/${id}` } });
    setBusy(true);
    setError('');
    try {
      await api.post('/bookings', { propertyId: id, ...form });
      nav('/dashboard', { state: { booked: true } });
    } catch (e) {
      setError(errMsg(e));
      api.get(`/properties/${id}/availability`).then((r) => setBooked(r.data));
    } finally {
      setBusy(false);
    }
  };

  const [first, ...rest] = p.images;

  return (
    <div className="max-w-6xl mx-auto px-4 py-8">
      <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight">{p.title}</h1>
      <p className="text-ink/60 mt-1">{p.type} in {p.city}, {p.country}</p>

      <div className="mt-5 grid gap-2 sm:grid-cols-4 sm:grid-rows-2 rounded-2xl overflow-hidden">
        {first ? <img src={first} alt={p.title} className="w-full h-64 sm:h-[26rem] object-cover sm:col-span-2 sm:row-span-2" /> : <div className="h-64 bg-mist sm:col-span-4 grid place-items-center">No photos yet</div>}
        {rest.slice(0, 4).map((src, i) => <img key={i} src={src} alt={`${p.title} photo ${i + 2}`} className="hidden sm:block w-full h-[12.9rem] object-cover" />)}
      </div>

      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_22rem]">
        <div>
          <p className="font-bold text-lg">Hosted by {p.host?.name}</p>
          <p className="text-ink/60">{p.maxGuests} guests · {p.bedrooms} bedrooms · {p.bathrooms} bathrooms</p>
          <hr className="my-5 border-line" />
          <p className="leading-relaxed max-w-prose">{p.description}</p>
          {p.amenities.length > 0 && (
            <>
              <h2 className="text-xl font-bold mt-8">What this place offers</h2>
              <ul className="mt-3 grid grid-cols-2 gap-2 max-w-md">
                {p.amenities.map((a) => <li key={a} className="before:content-['✓'] before:text-sea before:mr-2">{a}</li>)}
              </ul>
            </>
          )}
        </div>

        <aside className="lg:sticky lg:top-24 self-start border border-line rounded-2xl p-5 shadow-lg">
          <p><span className="text-2xl font-extrabold">{money(p.pricePerNight)}</span> <span className="text-ink/60">per night</span></p>
          <div className="grid grid-cols-2 gap-2 mt-4">
            <label className="text-sm font-medium">Check-in
              <input type="date" min={today()} className="input mt-1" value={form.checkIn} onChange={(e) => setForm({ ...form, checkIn: e.target.value })} />
            </label>
            <label className="text-sm font-medium">Check-out
              <input type="date" min={form.checkIn || today()} className="input mt-1" value={form.checkOut} onChange={(e) => setForm({ ...form, checkOut: e.target.value })} />
            </label>
          </div>
          <label className="block text-sm font-medium mt-2">Guests
            <input type="number" min="1" max={p.maxGuests} className="input mt-1" value={form.guests} onChange={(e) => setForm({ ...form, guests: e.target.value })} />
          </label>

          {nights > 0 && !clash && (
            <p className="mt-4 flex justify-between font-semibold border-t border-line pt-3">
              <span>{money(p.pricePerNight)} × {nights} night{nights > 1 && 's'}</span><span>{money(nights * p.pricePerNight)}</span>
            </p>
          )}
          {clash && <p role="alert" className="mt-3 text-sm text-red-700 bg-red-50 rounded-lg p-3">Not available on those dates. Check the booked dates below.</p>}
          {error && <p role="alert" className="mt-3 text-sm text-red-700 bg-red-50 rounded-lg p-3">{error}</p>}

          <button className="btn btn-primary w-full mt-4" disabled={busy || clash || nights < 1} onClick={reserve}>
            {busy ? 'Reserving…' : user ? 'Reserve' : 'Log in to reserve'}
          </button>

          {booked.length > 0 && (
            <div className="mt-5 text-sm">
              <p className="font-semibold">Already booked</p>
              <ul className="mt-1 text-ink/70 space-y-0.5">
                {booked.map((b, i) => <li key={i}>{day(b.checkIn)} to {day(b.checkOut)}</li>)}
              </ul>
            </div>
          )}
        </aside>
      </div>
    </div>
  );
}
