import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

export default function Navbar() {
  const { isAuthenticated, isAdmin, user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const close = () => setOpen(false);

  const handleLogout = () => {
    logout();
    navigate('/');
    close();
  };

  const linkClass = ({ isActive }) =>
    `nav-link ${isActive ? 'nav-link--active' : ''}`;

  const initials = user?.name
    ?.split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <header className="navbar">
      <div className="navbar__inner container">
        <Link to="/" className="navbar__brand" onClick={close}>
          <span className="navbar__logo">◆</span>
          Secure Gallery
        </Link>

        <button
          type="button"
          className={`navbar__toggle ${open ? 'navbar__toggle--open' : ''}`}
          aria-expanded={open}
          aria-label="Toggle menu"
          onClick={() => setOpen((v) => !v)}
        >
          <span />
          <span />
          <span />
        </button>

        <nav className={`navbar__nav ${open ? 'navbar__nav--open' : ''}`}>
          {!isAuthenticated ? (
            <>
              <NavLink to="/" end className={linkClass} onClick={close}>
                Home
              </NavLink>
              <a href="/#features" className="nav-link" onClick={close}>
                Features
              </a>
              <NavLink to="/login" className={linkClass} onClick={close}>
                Login
              </NavLink>
              <NavLink to="/register" className={linkClass} onClick={close}>
                <span className="nav-link--cta">Get Started</span>
              </NavLink>
            </>
          ) : (
            <>
              <div className="navbar__nav-group">
                <NavLink to="/dashboard" className={linkClass} onClick={close}>
                  Dashboard
                </NavLink>
                <NavLink to="/gallery" className={linkClass} onClick={close}>
                  My Gallery
                </NavLink>
                <NavLink to="/upload" className={linkClass} onClick={close}>
                  Upload
                </NavLink>
              </div>

              {isAdmin && (
                <>
                  <span className="navbar__divider" aria-hidden />
                  <div className="navbar__nav-group">
                    <NavLink to="/admin" end className={linkClass} onClick={close}>
                      Admin
                    </NavLink>
                    <NavLink to="/admin/users" className={linkClass} onClick={close}>
                      Users
                    </NavLink>
                    <NavLink to="/admin/photos" className={linkClass} onClick={close}>
                      All Photos
                    </NavLink>
                  </div>
                </>
              )}

              <span className="navbar__divider" aria-hidden />

              <NavLink to="/profile" className={linkClass} onClick={close}>
                Profile
              </NavLink>

              <span className="navbar__user">
                <span className="navbar__avatar">{initials}</span>
                {user?.name?.split(' ')[0]}
              </span>

              <button type="button" className="nav-link" onClick={handleLogout}>
                Logout
              </button>
            </>
          )}
        </nav>
      </div>
    </header>
  );
}
