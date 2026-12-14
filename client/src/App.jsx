import { Route, Routes } from 'react-router-dom';
import Navbar from './components/Navbar.jsx';
import ProtectedRoute from './components/ProtectedRoute.jsx';
import Home from './pages/Home.jsx';
import PropertyDetails from './pages/PropertyDetails.jsx';
import Login from './pages/Login.jsx';
import Register from './pages/Register.jsx';
import Dashboard from './pages/Dashboard.jsx';
import PropertyForm from './pages/PropertyForm.jsx';

export default function App() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/property/:id" element={<PropertyDetails />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/dashboard" element={<ProtectedRoute><Dashboard /></ProtectedRoute>} />
          <Route path="/host" element={<ProtectedRoute><PropertyForm /></ProtectedRoute>} />
          <Route path="/host/:id" element={<ProtectedRoute><PropertyForm /></ProtectedRoute>} />
          <Route path="*" element={<p className="p-10 text-center">That page doesn’t exist.</p>} />
        </Routes>
      </main>
    </>
  );
}
