import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

export default function Navbar() {
  const { user, logout } = useAuth();
  const nav = useNavigate();
  const link = ({ isActive }) => `px-3 py-2 rounded-lg text-sm font-medium ${isActive ? 'bg-mist text-sea' : 'hover:bg-mist'}`;

  return (
    <header className="sticky top-0 z-30 bg-white/95 backdrop-blur border-b border-line">
      <nav className="max-w-6xl mx-auto flex items-center justify-between gap-2 px-4 h-16">
        <Link to="/" className="font-display text-2xl font-extrabold text-sea tracking-tight">
          stayly
        </Link>
        <div className="flex items-center gap-1 flex-wrap justify-end">
          {user ? (
            <>
              <NavLink to="/host" className={link}>List your place</NavLink>
              <NavLink to="/dashboard" className={link}>Dashboard</NavLink>
              <button
                className="btn btn-ghost !py-1.5 text-sm"
                onClick={() => {
                  logout();
                  nav('/');
                }}
              >
                Log out ({user.name.split(' ')[0]})
              </button>
            </>
          ) : (
            <>
              <NavLink to="/login" className={link}>Log in</NavLink>
              <Link to="/register" className="btn btn-primary !py-1.5 text-sm">Sign up</Link>
            </>
          )}
        </div>
      </nav>
    </header>
  );
}
