import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import api, { PROPERTY_TYPES, errMsg } from '../api.js';

const blank = { title: '', description: '', city: '', country: 'India', type: 'Apartment', pricePerNight: '', maxGuests: 2, bedrooms: 1, bathrooms: 1, amenities: '' };

export default function PropertyForm() {
  const { id } = useParams();
  const nav = useNavigate();
  const [f, setF] = useState(blank);
  const [existing, setExisting] = useState([]);
  const [files, setFiles] = useState([]);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  useEffect(() => {
    if (!id) return;
    api.get(`/properties/${id}`).then(({ data }) => {
      setF({ ...blank, ...data, amenities: data.amenities.join(', ') });
      setExisting(data.images);
    }).catch((e) => setError(errMsg(e)));
  }, [id]);

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const body = new FormData();
    Object.keys(blank).forEach((k) => body.append(k, f[k]));
    if (id) body.append('keepImages', JSON.stringify(existing));
    [...files].forEach((file) => body.append('images', file));
    try {
      const { data } = id ? await api.put(`/properties/${id}`, body) : await api.post('/properties', body);
      nav(`/property/${data._id}`);
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form onSubmit={submit} className="max-w-2xl mx-auto px-4 py-10 space-y-4">
      <h1 className="text-3xl font-extrabold">{id ? 'Edit your listing' : 'List your place'}</h1>
      <label className="block text-sm font-medium">Title
        <input required className="input mt-1" value={f.title} onChange={set('title')} placeholder="Sunny 2BHK near the beach" />
      </label>
      <label className="block text-sm font-medium">Description
        <textarea required rows={4} className="input mt-1" value={f.description} onChange={set('description')} />
      </label>
      <div className="grid grid-cols-2 gap-4">
        <label className="text-sm font-medium">City
          <input required className="input mt-1" value={f.city} onChange={set('city')} />
        </label>
        <label className="text-sm font-medium">Country
          <input className="input mt-1" value={f.country} onChange={set('country')} />
        </label>
        <label className="text-sm font-medium">Type
          <select className="input mt-1" value={f.type} onChange={set('type')}>
            {PROPERTY_TYPES.map((t) => <option key={t}>{t}</option>)}
          </select>
        </label>
        <label className="text-sm font-medium">Price per night (₹)
          <input required type="number" min="1" className="input mt-1" value={f.pricePerNight} onChange={set('pricePerNight')} />
        </label>
        <label className="text-sm font-medium">Max guests
          <input type="number" min="1" className="input mt-1" value={f.maxGuests} onChange={set('maxGuests')} />
        </label>
        <label className="text-sm font-medium">Bedrooms
          <input type="number" min="0" className="input mt-1" value={f.bedrooms} onChange={set('bedrooms')} />
        </label>
        <label className="text-sm font-medium">Bathrooms
          <input type="number" min="0" className="input mt-1" value={f.bathrooms} onChange={set('bathrooms')} />
        </label>
      </div>
      <label className="block text-sm font-medium">Amenities (separate with commas)
        <input className="input mt-1" value={f.amenities} onChange={set('amenities')} placeholder="WiFi, AC, Kitchen, Parking" />
      </label>

      {existing.length > 0 && (
        <div>
          <p className="text-sm font-medium">Current photos</p>
          <div className="mt-2 flex flex-wrap gap-2">
            {existing.map((src) => (
              <div key={src} className="relative">
                <img src={src} alt="" className="h-20 w-28 object-cover rounded-lg" />
                <button type="button" aria-label="Remove photo" className="absolute -top-2 -right-2 h-6 w-6 rounded-full bg-white border border-line text-sm" onClick={() => setExisting(existing.filter((s) => s !== src))}>×</button>
              </div>
            ))}
          </div>
        </div>
      )}
      <label className="block text-sm font-medium">Add photos (up to 6, max 5 MB each)
        <input type="file" accept="image/*" multiple className="input mt-1" onChange={(e) => setFiles(e.target.files)} />
      </label>

      {error && <p role="alert" className="text-sm text-red-700 bg-red-50 rounded-lg p-3">{error}</p>}
      <button className="btn btn-primary" disabled={busy}>{busy ? 'Saving…' : id ? 'Save changes' : 'Publish listing'}</button>
    </form>
  );
}
