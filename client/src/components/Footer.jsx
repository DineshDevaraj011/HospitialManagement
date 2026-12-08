import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <h4>CarePulse Medical Center</h4>
            <p style={{ fontSize: '0.88rem', color: '#94a3b8' }}>
              NABH & JCI Accredited Multi-Specialty Hospital providing 24/7 emergency, outpatient,
              surgical, and diagnostic care.
            </p>
          </div>
          <div>
            <h4>Hospital</h4>
            <Link to="/about">About Us</Link>
            <Link to="/departments">Departments</Link>
            <Link to="/doctors">Doctors</Link>
            <Link to="/services">Services & Facilities</Link>
            <Link to="/packages">Health Packages</Link>
          </div>
          <div>
            <h4>Community</h4>
            <Link to="/gallery">Gallery</Link>
            <Link to="/news">News & Health Tips</Link>
            <Link to="/testimonials">Testimonials</Link>
            <Link to="/careers">Careers</Link>
            <Link to="/contact">Contact Us</Link>
          </div>
          <div>
            <h4>Support & Legal</h4>
            <Link to="/emergency">Emergency & Ambulance (108)</Link>
            <Link to="/faq">FAQ</Link>
            <Link to="/privacy">Privacy Policy</Link>
            <Link to="/terms">Terms of Service</Link>
          </div>
        </div>
        <div style={{ borderTop: '1px solid #1e293b', paddingTop: 18, fontSize: '0.84rem', color: '#64748b' }}>
          © {new Date().getFullYear()} CarePulse Medical Center. All rights reserved.
        </div>
      </div>
    </footer>
  );
}
