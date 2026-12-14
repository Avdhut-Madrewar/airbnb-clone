import { useEffect, useState } from 'react';
import api, { PROPERTY_TYPES, errMsg, today } from '../api.js';
import PropertyCard from '../components/PropertyCard.jsx';

const empty = { location: '', checkIn: '', checkOut: '', guests: '', type: '', minPrice: '', maxPrice: '', bedrooms: '', sort: '' };

export default function Home() {
  const [f, setF] = useState(empty);
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  // Debounced fetch whenever any search/filter value changes
  useEffect(() => {
    const params = Object.fromEntries(Object.entries(f).filter(([, v]) => v));
    if (!(params.checkIn && params.checkOut)) {
      delete params.checkIn;
      delete params.checkOut;
    }
    const t = setTimeout(() => {
      setLoading(true);
      api
        .get('/properties', { params })
        .then((r) => {
          setItems(r.data);
          setError('');
        })
        .catch((e) => setError(errMsg(e)))
        .finally(() => setLoading(false));
    }, 300);
    return () => clearTimeout(t);
  }, [f]);

  return (
    <>
      <section className="bg-sea-deep text-white">
        <div className="max-w-6xl mx-auto px-4 pt-14 pb-24">
          <h1 className="text-4xl sm:text-6xl font-extrabold leading-[1.05] max-w-3xl tracking-tight">
            Find a place that feels like yours, wherever you’re headed.
          </h1>
          <p className="mt-4 text-white/75 max-w-xl">Homes, cabins and farm stays hosted by real people. Pick your dates and see only what’s free.</p>
        </div>
      </section>

      <div className="max-w-6xl mx-auto px-4 -mt-12">
        <div className="bg-white rounded-2xl border border-line shadow-lg p-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-[2fr_1fr_1fr_1fr]">
          <label className="text-sm font-medium">Where
            <input className="input mt-1" placeholder="City, state or place name" value={f.location} onChange={set('location')} />
          </label>
          <label className="text-sm font-medium">Check-in
            <input type="date" min={today()} className="input mt-1" value={f.checkIn} onChange={set('checkIn')} />
          </label>
          <label className="text-sm font-medium">Check-out
            <input type="date" min={f.checkIn || today()} className="input mt-1" value={f.checkOut} onChange={set('checkOut')} />
          </label>
          <label className="text-sm font-medium">Guests
            <input type="number" min="1" className="input mt-1" placeholder="Any" value={f.guests} onChange={set('guests')} />
          </label>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-2">
          <button className={`btn btn-ghost !py-1.5 text-sm ${!f.type && '!bg-sea !text-white'}`} onClick={() => setF({ ...f, type: '' })}>All</button>
          {PROPERTY_TYPES.map((t) => (
            <button key={t} className={`btn btn-ghost !py-1.5 text-sm ${f.type === t && '!bg-sea !text-white'}`} onClick={() => setF({ ...f, type: t })}>{t}</button>
          ))}
          <div className="flex flex-wrap items-center gap-2 sm:ml-auto">
            <input type="number" min="0" className="input !w-28 !py-1.5" placeholder="Min ₹" aria-label="Minimum price" value={f.minPrice} onChange={set('minPrice')} />
            <input type="number" min="0" className="input !w-28 !py-1.5" placeholder="Max ₹" aria-label="Maximum price" value={f.maxPrice} onChange={set('maxPrice')} />
            <select className="input !w-auto !py-1.5" aria-label="Bedrooms" value={f.bedrooms} onChange={set('bedrooms')}>
              <option value="">Any bedrooms</option>
              {[1, 2, 3, 4].map((n) => <option key={n} value={n}>{n}+ bedrooms</option>)}
            </select>
            <select className="input !w-auto !py-1.5" aria-label="Sort" value={f.sort} onChange={set('sort')}>
              <option value="">Newest</option>
              <option value="priceAsc">Price: low to high</option>
              <option value="priceDesc">Price: high to low</option>
            </select>
          </div>
        </div>

        <section className="py-8">
          {error && <p className="rounded-lg bg-red-50 text-red-700 p-3 mb-4">{error} Is the server running on port 5000?</p>}
          {loading ? (
            <p className="text-ink/60">Searching…</p>
          ) : items.length === 0 ? (
            <div className="text-center py-16">
              <p className="font-display text-2xl font-bold">No places match yet</p>
              <p className="text-ink/60 mt-1">Try other dates, a wider price range or fewer filters.</p>
              <button className="btn btn-ghost mt-4" onClick={() => setF(empty)}>Clear all filters</button>
            </div>
          ) : (
            <div className="grid gap-x-6 gap-y-9 sm:grid-cols-2 lg:grid-cols-4">
              {items.map((p) => <PropertyCard key={p._id} p={p} />)}
            </div>
          )}
        </section>
      </div>
    </>
  );
}
