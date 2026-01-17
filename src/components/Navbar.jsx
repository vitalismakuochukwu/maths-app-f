import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [user, setUser] = useState(null);
  const location = useLocation();

  // Check for logged-in user whenever location changes (navigation happens)
  useEffect(() => {
    const storedUser = localStorage.getItem('user');
    setUser(storedUser ? JSON.parse(storedUser) : null);
  }, [location]);

  const isActive = (path) => {
    if (path.includes('#')) {
      return location.pathname + location.hash === path;
    }
    return location.pathname === path;
  };

  const handleNavClick = (e, path) => {
    setIsOpen(false);

    if (path.startsWith('/#') && location.pathname === '/') {
      e.preventDefault();
      const id = path.replace('/#', '');
      const element = document.getElementById(id);
      if (element) {
        element.scrollIntoView({ behavior: 'smooth' });
        window.history.pushState(null, '', path);
      }
    } else if (path === '/' && location.pathname === '/') {
      e.preventDefault();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      window.history.pushState(null, '', '/');
    }
  };

  const navLinks = [
    { path: '/', label: 'Home', icon: '🏠' },
    { path: '/#trust', label: 'Why Us', icon: '🛡️' },
    { path: '/#curriculum', label: 'Curriculum', icon: '📚' },
    { path: '/#demo', label: 'Demo', icon: '🎥' },
    { path: '/#join', label: 'Join', icon: '🚀' },
    { path: '/play', label: 'Play', icon: '🎮' },
  ];

  return (
    <nav className="bg-white shadow-md sticky top-0 z-50 font-sans">
      <div className="max-w-6xl mx-auto px-4">
        <div className="flex justify-between items-center h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2 text-xl font-bold text-blue-600 no-underline hover:text-blue-700 transition-colors">
            <span className="text-2xl">🧮</span>
            <span>TinyMath</span>
          </Link>

          {/* Desktop Menu */}
          <div className="hidden md:flex space-x-4">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={(e) => handleNavClick(e, link.path)}
                className={`flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold transition-all no-underline ${
                  isActive(link.path)
                    ? 'text-white bg-blue-500 shadow-md transform scale-105'
                    : 'text-gray-600 hover:text-blue-600 hover:bg-blue-50'
                }`}
              >
                <span>{link.icon}</span>
                {link.label}
              </Link>
            ))}

            {/* Dynamic Auth Button */}
            {user ? (
              <Link
                to="/parent-dashboard"
                className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold text-white bg-blue-600 shadow-md hover:bg-blue-700 transition-all transform hover:scale-105 no-underline"
              >
                <span>👨‍👩‍👧</span> Parent Hub
              </Link>
            ) : (
              <Link
                to="/login"
                className="flex items-center gap-2 px-4 py-2 rounded-full text-sm font-bold text-gray-600 hover:text-blue-600 hover:bg-blue-50 transition-all no-underline"
              >
                <span>🔑</span> Login
              </Link>
            )}
          </div>

          {/* Mobile Menu Button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setIsOpen(!isOpen)}
              className="text-gray-600 hover:text-blue-600 focus:outline-none p-2"
              aria-label="Toggle menu"
            >
              <svg className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                {isOpen ? (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                ) : (
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
                )}
              </svg>
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Menu Dropdown */}
      {isOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 absolute w-full shadow-lg">
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navLinks.map((link) => (
              <Link
                key={link.path}
                to={link.path}
                onClick={(e) => handleNavClick(e, link.path)}
                className={`block px-3 py-3 rounded-md text-base font-medium no-underline ${
                  isActive(link.path)
                    ? 'text-blue-600 bg-blue-50 border-l-4 border-blue-500'
                    : 'text-gray-600 hover:text-blue-600 hover:bg-gray-50'
                }`}
              >
                <span className="mr-3">{link.icon}</span>
                {link.label}
              </Link>
            ))}
            {user ? (
              <Link
                to="/parent-dashboard"
                onClick={() => setIsOpen(false)}
                className="block px-3 py-3 rounded-md text-base font-medium no-underline text-blue-600 bg-blue-50"
              >
                <span className="mr-3">👨‍👩‍👧</span> Parent Hub
              </Link>
            ) : (
              <Link
                to="/login"
                onClick={() => setIsOpen(false)}
                className="block px-3 py-3 rounded-md text-base font-medium no-underline text-gray-600"
              >
                <span className="mr-3">🔑</span> Login
              </Link>
            )}
          </div>
        </div>
      )}
    </nav>
  );
};

export default Navbar;