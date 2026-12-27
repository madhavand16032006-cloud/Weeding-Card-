import { Link } from 'react-router-dom';
import { Footer } from '../components/Footer.tsx';
import { Navbar } from '../components/Navbar.tsx';

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col bg-[#F8F4EC] text-[#171717]">
      <Navbar />
      <main className="flex flex-1 flex-col items-center justify-center px-6 py-24 text-center">
        <p className="text-xs font-medium tracking-[0.24em] uppercase text-[#702C38]">Page 404</p>
        <h1 className="font-editorial mt-3 text-6xl font-medium">Page not found</h1>
        <p className="mt-3 max-w-md text-sm text-[#171717]/70">
          The page or invitation address you requested does not exist or may have moved.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Link to="/" className="bg-[#171717] px-6 py-3 text-xs font-medium text-[#F8F4EC]">
            Return Home
          </Link>
          <Link to="/templates" className="border border-[#171717]/25 px-6 py-3 text-xs font-medium text-[#171717]">
            Browse Templates
          </Link>
        </div>
      </main>
      <Footer />
    </div>
  );
}
