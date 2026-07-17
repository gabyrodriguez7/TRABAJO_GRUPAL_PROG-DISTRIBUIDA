import { Link, useLocation } from 'react-router-dom';
import gsap from 'gsap';
import { useGSAP } from '@gsap/react';
import { useRef } from 'react';

const Navbar = () => {
  const location = useLocation();
  const navRef = useRef<HTMLElement>(null);

  useGSAP(() => {
    gsap.from('li', {
      y: -20,
      opacity: 0,
      stagger: 0.1,
      duration: 0.8,
      ease: 'power3.out'
    });
  }, { scope: navRef });

  const links = [
    { path: '/', label: 'Home' },
    { path: '/authors', label: 'Authors' },
    { path: '/books', label: 'Books' },
    { path: '/customers', label: 'Customers' }
  ];

  return (
    <nav ref={navRef} style={{ 
      background: 'rgba(15, 23, 42, 0.7)', 
      backdropFilter: 'blur(16px)',
      borderBottom: '1px solid rgba(255, 255, 255, 0.1)',
      padding: '1rem 2rem',
      position: 'sticky',
      top: 0,
      zIndex: 50,
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      boxShadow: '0 4px 30px rgba(0, 0, 0, 0.1)'
    }}>
      <div style={{ color: '#fff', fontSize: '1.5rem', fontWeight: 'bold', letterSpacing: '2px', textTransform: 'uppercase' }}>
        <span style={{ color: '#6366f1' }}>Books</span>Store
      </div>
      <ul style={{ display: 'flex', gap: '2rem', listStyle: 'none', margin: 0, padding: 0 }}>
        {links.map(link => {
          const isActive = location.pathname === link.path;
          return (
            <li key={link.path}>
              <Link 
                to={link.path} 
                style={{ 
                  color: isActive ? '#6366f1' : '#cbd5e1', 
                  textDecoration: 'none', 
                  fontWeight: isActive ? 600 : 400,
                  fontSize: '1rem',
                  transition: 'color 0.3s ease',
                  borderBottom: isActive ? '2px solid #6366f1' : '2px solid transparent',
                  paddingBottom: '0.25rem'
                }}
                onMouseEnter={(e) => (e.currentTarget.style.color = '#fff')}
                onMouseLeave={(e) => (e.currentTarget.style.color = isActive ? '#6366f1' : '#cbd5e1')}
              >
                {link.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
};

export default Navbar;
