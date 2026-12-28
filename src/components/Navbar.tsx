import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useAuth } from '../context/AuthContext.tsx';

export function Navbar() {
  const { user } = useAuth();
  const location = useLocation();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navLinks = [
    { to: '/templates', label: 'Templates' },
    { to: '/#custom-enquiry', label: 'Custom Design' },
    { to: '/pricing', label: 'Free & Access' },
    { to: '/invite/madhavan-priya', label: 'Live Sample' },
    ...(user ? [{ to: '/dashboard', label: 'Dashboard' }] : []),
    ...(user?.role === 'admin' ? [{ to: '/admin', label: 'Admin' }] : []),
  ];

  const isActive = (to: string) => {
    if (to.startsWith('/#')) return false;
    return location.pathname === to || location.pathname.startsWith(`${to}/`);
  };

  return (
    <header className="sticky top-0 z-40 border-b border-[#171717]/10 bg-[#F8F4EC]/92 backdrop-blur-md">
      <div className="mx-auto flex h-16 max-w-[1280px] items-center justify-between gap-8 px-6 lg:px-10">
        {/* Zone 1: Single text element wordmark */}
        <Link
          to="/"
          className="font-editorial whitespace-nowrap shrink-0 text-[26px] font-semibold tracking-tight text-[#171717] transition-opacity hover:opacity-75"
        >
          Omtecho
        </Link>

        {/* Zone 2: 4–5 clean single-line navigation links */}
        <nav
          aria-label="Primary navigation"
          className="hidden items-center gap-7 md:flex"
        >
          {navLinks.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              className={`whitespace-nowrap shrink-0 text-[14px] font-medium transition-colors ${
                isActive(item.to)
                  ? 'text-[#702C38] underline decoration-[#D8B878] decoration-2 underline-offset-8'
                  : 'text-[#171717]/75 hover:text-[#171717] hover:underline hover:decoration-[#D8B878] hover:underline-offset-8'
              }`}
            >
              {item.label}
            </Link>
          ))}
        </nav>

        {/* Zone 3: 1 primary action */}
        <div className="flex shrink-0 items-center gap-3">
          {user ? (
            <Link
              to="/templates"
              className="hidden whitespace-nowrap shrink-0 bg-[#702C38] px-5 py-2.5 text-[13px] font-medium text-[#F8F4EC] transition-colors hover:bg-[#521E28] md:inline-flex"
            >
              Create Invite
            </Link>
          ) : (
            <Link
              to="/auth"
              className="hidden whitespace-nowrap shrink-0 bg-[#702C38] px-5 py-2.5 text-[13px] font-medium text-[#F8F4EC] transition-colors hover:bg-[#521E28] md:inline-flex"
            >
              Sign In
            </Link>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="inline-flex h-10 w-10 items-center justify-center text-[#171717] md:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-[#171717]/10 bg-[#F8F4EC] px-6 py-4 md:hidden">
          <div className="flex flex-col gap-3">
            {navLinks.map((item) => (
              <Link
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className="py-1.5 text-[15px] font-medium text-[#171717]/85 hover:text-[#702C38]"
              >
                {item.label}
              </Link>
            ))}
            <Link
              to={user ? '/templates' : '/auth'}
              onClick={() => setMobileOpen(false)}
              className="mt-2 inline-flex justify-center bg-[#702C38] px-5 py-3 text-[14px] font-medium text-[#F8F4EC] hover:bg-[#521E28]"
            >
              {user ? 'Create Invite' : 'Sign In'}
            </Link>
          </div>
        </div>
      )}
    </header>
  );
}
