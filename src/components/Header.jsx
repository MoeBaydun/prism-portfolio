import { useEffect, useState } from 'react';
import Magnetic from './Magnetic';

export default function Header({ onNavigate, activeView, isScrolled }) {
  const [time, setTime] = useState('');

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      setTime(
        now.toLocaleTimeString('en-GB', {
          hour: '2-digit',
          minute: '2-digit',
          second: '2-digit',
        })
      );
    };
    updateClock();
    const id = setInterval(updateClock, 1000);
    return () => clearInterval(id);
  }, []);

  const navItems = [
    { label: 'Work', target: '#works' },
    { label: 'About', target: '#manifesto' },
    { label: 'Process', target: '#capabilities' },
    { label: 'Archive', target: '#archive' },
    { label: 'Contact', target: '#contact' },
  ];

  return (
    <header className={`site-header ${isScrolled ? 'is-scrolled' : ''}`}>
      <Magnetic strength={0.22}>
        <button
          type="button"
          className="brand-mark"
          onClick={() => onNavigate('home', '#hero')}
          data-cursor="pointer"
        >
          <span className="brand-dot" />
          <span>YOUR BRAND</span>
        </button>
      </Magnetic>

      <nav aria-label="Primary navigation">
        <ul className="nav-links">
          {navItems.map((item) => (
            <li key={item.target}>
              <Magnetic strength={0.2}>
                <button
                  type="button"
                  className={`nav-link ${activeView === 'home' && item.target === '#works' ? '' : ''}`}
                  onClick={() => onNavigate('home', item.target)}
                  data-cursor="pointer"
                >
                  {item.label}
                </button>
              </Magnetic>
            </li>
          ))}
        </ul>
      </nav>

      <div className="header-meta">
        <span>{time}</span>
        <span className="status-pill">
          <span className="status-pulse" />
          <span>AVAILABLE</span>
        </span>
      </div>
    </header>
  );
}
