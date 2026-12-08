import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import {
  HeartPulse,
  PhoneCall,
  LogOut,
  User,
  Menu,
  X,
  Info,
  Building2,
  Stethoscope,
  BriefcaseMedical,
  PackageCheck,
  Mail,
  LogIn,
  CalendarPlus,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const portalPath =
    user?.role === 'admin' ? '/admin' : user?.role === 'doctor' ? '/doctor' : '/patient';

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="navbar">
      <div className="container navbar-inner">
        <div className="navbar-top-row">
          <Link to="/" className="brand" onClick={closeMenu}>
            <HeartPulse size={24} />
            <span>CarePulse Hospital</span>
          </Link>

          <button
            className="btn btn-outline btn-sm mobile-menu-btn"
            onClick={() => setMenuOpen((v) => !v)}
            aria-label="Toggle Navigation"
          >
            {menuOpen ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>

        <nav className={`nav-links ${menuOpen ? 'open' : ''}`}>
          <NavLink to="/about" onClick={closeMenu}><Info size={16} className="mobile-nav-icon" /> About</NavLink>
          <NavLink to="/departments" onClick={closeMenu}><Building2 size={16} className="mobile-nav-icon" /> Departments</NavLink>
          <NavLink to="/doctors" onClick={closeMenu}><Stethoscope size={16} className="mobile-nav-icon" /> Doctors</NavLink>
          <NavLink to="/services" onClick={closeMenu}><BriefcaseMedical size={16} className="mobile-nav-icon" /> Services</NavLink>
          <NavLink to="/packages" onClick={closeMenu}><PackageCheck size={16} className="mobile-nav-icon" /> Health Packages</NavLink>
          <NavLink to="/emergency" onClick={closeMenu} className="nav-emergency">
            <PhoneCall size={15} />
            Emergency
          </NavLink>
          <NavLink to="/contact" onClick={closeMenu}><Mail size={16} className="mobile-nav-icon" /> Contact</NavLink>
        </nav>

        <div className={`nav-actions ${menuOpen ? 'open' : ''}`}>
          {user ? (
            <>
              <Link to={portalPath} className="btn btn-outline btn-sm" onClick={closeMenu}>
                <User size={15} />
                {user.name.split(' ')[0]} ({user.role})
              </Link>
              <button
                className="btn btn-sm btn-outline"
                onClick={() => {
                  logout();
                  closeMenu();
                  navigate('/');
                }}
              >
                <LogOut size={15} />
                <span className="mobile-only-label">Logout</span>
              </button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn btn-outline btn-sm" onClick={closeMenu}>
                <LogIn size={15} className="mobile-nav-icon" />
                Login
              </Link>
              <Link to="/patient/book" className="btn btn-primary btn-sm" onClick={closeMenu}>
                <CalendarPlus size={15} className="mobile-nav-icon" />
                Book Appointment
              </Link>
            </>
          )}
        </div>
      </div>
    </header>
  );
}
