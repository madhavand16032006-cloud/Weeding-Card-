import { Link } from 'react-router-dom';

export function Footer() {
  return (
    <footer className="border-t border-[#171717]/10 bg-[#171717] text-[#F8F4EC]">
      <div className="mx-auto grid max-w-[1280px] gap-12 px-6 py-16 lg:grid-cols-4 lg:px-10">
        <div className="lg:col-span-2">
          <div className="font-editorial text-3xl font-semibold tracking-tight text-[#F8F4EC]">
            Omtecho Wedding Cards
          </div>
          <p className="mt-2 text-sm text-[#D8B878]">Make Your Moment Timeless.</p>
          <p className="mt-4 max-w-md text-sm leading-relaxed text-[#F8F4EC]/70">
            Designed and published by Omtecho Studio. Operating remotely to serve couples across Tamil Nadu, India, and worldwide with bilingual interactive wedding invitations.
          </p>
          <p className="mt-4 text-sm">
            <a
              href="mailto:omtecho.tech@gmail.com"
              className="text-[#D8B878] underline decoration-[#D8B878]/50 underline-offset-4 transition-colors hover:text-[#F8F4EC]"
            >
              omtecho.tech@gmail.com
            </a>
          </p>
        </div>

        <div>
          <h3 className="font-sans text-sm font-semibold text-[#F8F4EC]">Explore</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-[#F8F4EC]/70">
            <li>
              <Link to="/templates" className="transition-colors hover:text-[#D8B878]">
                Template Gallery
              </Link>
            </li>
            <li>
              <Link to="/pricing" className="transition-colors hover:text-[#D8B878]">
                Pricing Packages
              </Link>
            </li>
            <li>
              <Link to="/invite/madhavan-priya" className="transition-colors hover:text-[#D8B878]">
                Live Sample Invitation
              </Link>
            </li>
            <li>
              <Link to="/dashboard" className="transition-colors hover:text-[#D8B878]">
                Customer Dashboard
              </Link>
            </li>
          </ul>
        </div>

        <div>
          <h3 className="font-sans text-sm font-semibold text-[#F8F4EC]">Studio</h3>
          <ul className="mt-4 space-y-2.5 text-sm text-[#F8F4EC]/70">
            <li>Address: Remote (Worldwide Online Studio)</li>
            <li>
              <a
                href="mailto:omtecho.tech@gmail.com"
                className="transition-colors hover:text-[#D8B878]"
              >
                omtecho.tech@gmail.com
              </a>
            </li>
            <li>
              <Link to="/auth" className="transition-colors hover:text-[#D8B878]">
                Account Sign In
              </Link>
            </li>
            <li>
              <Link to="/admin" className="transition-colors hover:text-[#D8B878]">
                Studio Admin
              </Link>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-[#F8F4EC]/10">
        <div className="mx-auto flex max-w-[1280px] flex-col items-start justify-between gap-2 px-6 py-5 text-xs text-[#F8F4EC]/55 sm:flex-row sm:items-center lg:px-10">
          <span>© {new Date().getFullYear()} Omtecho Studio. All rights reserved.</span>
          <span>Remote Studio · omtecho.tech@gmail.com</span>
        </div>
      </div>
    </footer>
  );
}
