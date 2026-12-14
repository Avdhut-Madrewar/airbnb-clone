import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { errMsg } from '../api.js';

export default function Register() {
  const { register } = useAuth();
  const nav = useNavigate();
  const [f, setF] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value });

  const submit = async (e) => {
    e.preventDefault();
    setBusy(true);
    try {
      await register(f.name, f.email, f.password);
      nav('/dashboard');
    } catch (err) {
      setError(errMsg(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="max-w-md mx-auto px-4 py-14">
      <h1 className="text-3xl font-extrabold">Create your account</h1>
      <form onSubmit={submit} className="mt-6 space-y-4">
        <label className="block text-sm font-medium">Full name
          <input required className="input mt-1" value={f.name} onChange={set('name')} />
        </label>
        <label className="block text-sm font-medium">Email
          <input type="email" required className="input mt-1" value={f.email} onChange={set('email')} />
        </label>
        <label className="block text-sm font-medium">Password (6+ characters)
          <input type="password" minLength={6} required className="input mt-1" value={f.password} onChange={set('password')} />
        </label>
        {error && <p role="alert" className="text-sm text-red-700 bg-red-50 rounded-lg p-3">{error}</p>}
        <button className="btn btn-primary w-full" disabled={busy}>{busy ? 'Creating account…' : 'Sign up'}</button>
      </form>
      <p className="mt-4 text-sm text-ink/70">Already have an account? <Link className="text-sea font-semibold" to="/login">Log in</Link></p>
    </div>
  );
}
