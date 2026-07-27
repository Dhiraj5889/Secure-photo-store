import { Outlet } from 'react-router-dom';
import Navbar from './Navbar';

export default function AppLayout() {
  return (
    <div className="app-shell">
      <Navbar />
      <main className="app-main">
        <Outlet />
      </main>
      <footer className="app-footer">
        <div className="container app-footer__inner">
          <div className="app-footer__brand">
            <span className="navbar__logo">◆</span>
            Secure Photo Gallery
          </div>
          <p className="app-footer__meta">
            © {new Date().getFullYear()} · AES-256 encrypted · Private by design
          </p>
        </div>
      </footer>
    </div>
  );
}
