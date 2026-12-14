import { useCallback, useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import api, { day, errMsg, money } from '../api.js';
import { useAuth } from '../context/AuthContext.jsx';

const Badge = ({ s }) => (
  <span className={`text-xs font-semibold rounded-full px-2 py-0.5 ${s === 'confirmed' ? 'bg-mist text-sea' : 'bg-red-50 text-red-700'}`}>{s}</span>
);

export default function Dashboard() {
  const { user } = useAuth();
  const { state } = useLocation();
  const [tab, setTab] = useState('trips');
  const [trips, setTrips] = useState([]);
  const [hosting, setHosting] = useState([]);
  const [listings, setListings] = useState([]);
  const [msg, setMsg] = useState(state?.booked ? 'Your stay is booked. Have a great trip!' : '');

  const load = useCallback(async () => {
    try {
      const [a, b, c] = await Promise.all([api.get('/bookings/mine'), api.get('/bookings/hosting'), api.get('/properties/mine')]);
      setTrips(a.data);
      setHosting(b.data);
      setListings(c.data);
    } catch (e) {
      setMsg(errMsg(e));
    }
  }, []);
  useEffect(() => { load(); }, [load]);

  const cancel = async (id) => {
    if (!confirm('Cancel this booking?')) return;
    await api.patch(`/bookings/${id}/cancel`).catch((e) => setMsg(errMsg(e)));
    load();
  };
  const remove = async (id) => {
    if (!confirm('Delete this listing and its bookings? This cannot be undone.')) return;
    await api.delete(`/properties/${id}`).catch((e) => setMsg(errMsg(e)));
    load();
  };

  const tabs = [['trips', `My trips (${trips.length})`], ['hosting', `Reservations (${hosting.length})`], ['listings', `My listings (${listings.length})`]];

  return (
    <div className="max-w-5xl mx-auto px-4 py-10">
      <h1 className="text-3xl font-extrabold">Hi {user.name.split(' ')[0]}</h1>
      {msg && <p role="status" className="mt-4 rounded-lg bg-mist text-sea p-3">{msg}</p>}

      <div className="mt-6 flex gap-2 flex-wrap border-b border-line pb-3">
        {tabs.map(([k, label]) => (
          <button key={k} onClick={() => setTab(k)} className={`btn !py-1.5 text-sm ${tab === k ? 'btn-primary' : 'btn-ghost'}`}>{label}</button>
        ))}
      </div>

      <div className="mt-6 space-y-3">
        {tab === 'trips' && (trips.length === 0
          ? <Empty text="You haven’t booked anything yet." to="/" cta="Find a place" />
          : trips.map((b) => (
            <Row key={b._id} title={b.property?.title || 'Listing removed'} sub={`${day(b.checkIn)} to ${day(b.checkOut)} · ${b.guests} guest${b.guests > 1 ? 's' : ''} · ${money(b.totalPrice)}`} badge={<Badge s={b.status} />}>
              {b.property && <Link className="btn btn-ghost text-sm" to={`/property/${b.property._id}`}>View</Link>}
              {b.status === 'confirmed' && <button className="btn btn-danger text-sm" onClick={() => cancel(b._id)}>Cancel</button>}
            </Row>
          )))}

        {tab === 'hosting' && (hosting.length === 0
          ? <Empty text="No one has booked your places yet." />
          : hosting.map((b) => (
            <Row key={b._id} title={b.property?.title} sub={`${b.guest?.name} (${b.guest?.email}) · ${day(b.checkIn)} to ${day(b.checkOut)} · ${money(b.totalPrice)}`} badge={<Badge s={b.status} />}>
              {b.status === 'confirmed' && <button className="btn btn-danger text-sm" onClick={() => cancel(b._id)}>Cancel</button>}
            </Row>
          )))}

        {tab === 'listings' && (
          <>
            <Link to="/host" className="btn btn-primary">Add a listing</Link>
            {listings.length === 0
              ? <Empty text="You haven’t listed a place yet." />
              : listings.map((p) => (
                <Row key={p._id} title={p.title} sub={`${p.city} · ${money(p.pricePerNight)} per night`} img={p.images[0]}>
                  <Link className="btn btn-ghost text-sm" to={`/property/${p._id}`}>View</Link>
                  <Link className="btn btn-ghost text-sm" to={`/host/${p._id}`}>Edit</Link>
                  <button className="btn btn-danger text-sm" onClick={() => remove(p._id)}>Delete</button>
                </Row>
              ))}
          </>
        )}
      </div>
    </div>
  );
}

function Row({ title, sub, badge, img, children }) {
  return (
    <div className="flex flex-wrap items-center gap-4 border border-line rounded-xl p-4">
      {img && <img src={img} alt="" className="h-16 w-24 rounded-lg object-cover" />}
      <div className="flex-1 min-w-48">
        <p className="font-bold">{title} {badge}</p>
        <p className="text-sm text-ink/60">{sub}</p>
      </div>
      <div className="flex gap-2">{children}</div>
    </div>
  );
}

function Empty({ text, to, cta }) {
  return (
    <div className="py-10 text-center text-ink/60">
      <p>{text}</p>
      {to && <Link to={to} className="btn btn-primary mt-3">{cta}</Link>}
    </div>
  );
}
