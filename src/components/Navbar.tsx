import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandMark } from './BrandMark';

const NAV_LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/how-it-works', label: 'How It Works', end: false },
  { to: '/diseases', label: 'Disease Library', end: false },
  { to: '/about', label: 'About', end: false },
];

export function Navbar() {
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 bg-[#F7F8F5]/95 backdrop-blur-sm border-b border-[#DCE2DA]">
      <div className="max-w-7xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-8">
        <Link to="/" className="whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4">
          <BrandMark />
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-[#526056]">
          {NAV_LINKS.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                `py-1 whitespace-nowrap shrink-0 border-b transition-colors duration-150 ${
                  isActive
                    ? 'text-[#103A2B] border-[#174B35]'
                    : 'text-[#526056] border-transparent hover:text-[#103A2B] hover:border-[#91A68D]'
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-5 shrink-0">
          {user ? (
            <Link
              to="/app/dashboard"
              className="px-4 py-2 text-sm font-medium text-white bg-[#174B35] hover:bg-[#103A2B] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0"
            >
              Open Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="text-sm font-medium text-[#202A24] hover:text-[#174B35] transition-colors whitespace-nowrap shrink-0"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="px-4 py-2 text-sm font-medium text-white bg-[#174B35] hover:bg-[#103A2B] rounded-md transition-colors duration-150 whitespace-nowrap shrink-0"
              >
                Get Started
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
          className="md:hidden p-2 -mr-2 text-[#202A24] hover:text-[#174B35] rounded-md min-h-[44px] min-w-[44px] flex items-center justify-center"
        >
          {mobileOpen ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {mobileOpen && (
        <div className="md:hidden border-t border-[#DCE2DA] bg-white px-5 py-4 space-y-3">
          <nav className="flex flex-col space-y-1">
            {NAV_LINKS.map((link) => (
              <NavLink
                key={link.to}
                to={link.to}
                end={link.end}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `py-2.5 text-sm font-medium border-b border-[#EEF2EC] ${
                    isActive ? 'text-[#174B35]' : 'text-[#202A24]'
                  }`
                }
              >
                {link.label}
              </NavLink>
            ))}
          </nav>
          <div className="pt-2 flex flex-col gap-2">
            {user ? (
              <Link
                to="/app/dashboard"
                onClick={() => setMobileOpen(false)}
                className="w-full text-center py-2.5 px-4 text-sm font-medium text-white bg-[#174B35] rounded-md"
              >
                Open Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-2.5 px-4 text-sm font-medium text-[#174B35] border border-[#DCE2DA] rounded-md"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileOpen(false)}
                  className="w-full text-center py-2.5 px-4 text-sm font-medium text-white bg-[#174B35] rounded-md"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
