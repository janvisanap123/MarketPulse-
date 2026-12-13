import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Gem, Menu, X } from 'lucide-react';
import Button from '../common/Button';
import { useAuth } from '../../hooks/useAuth';

export default function PublicNavbar() {
  const { isAuthenticated } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-gold-light/60 bg-canvas/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-brown-espresso text-gold">
            <Gem className="h-5 w-5" />
          </div>
          <div>
            <span className="font-serif text-xl font-bold tracking-tight text-brown-espresso">
              MarketPulse
            </span>
            <span className="hidden sm:inline-block ml-2 text-[11px] font-medium uppercase tracking-widest text-muted">
              Jewellery Intelligence
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-7 text-sm font-medium text-brown">
          <a href="#capabilities" className="hover:text-brown-espresso transition">
            Capabilities
          </a>
          <a href="#workflow" className="hover:text-brown-espresso transition">
            How It Works
          </a>
          <a href="#preview" className="hover:text-brown-espresso transition">
            Intelligence Preview
          </a>
          <Link to="/demo" className="text-gold-dark hover:text-brown-espresso transition">
            Live Jewellery ERP Demo
          </Link>
        </nav>

        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <Link to="/dashboard">
              <Button variant="primary">Open Workspace</Button>
            </Link>
          ) : (
            <>
              <Link to="/login">
                <Button variant="ghost">Login</Button>
              </Link>
              <Link to="/register">
                <Button variant="primary">Get Started</Button>
              </Link>
            </>
          )}
        </div>

        <button
          type="button"
          className="md:hidden rounded-lg p-2 text-brown-espresso hover:bg-cream"
          onClick={() => setMobileOpen((prev) => !prev)}
          aria-label="Toggle navigation"
        >
          {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {mobileOpen && (
        <div className="border-t border-gold-light/60 bg-canvas px-4 py-4 md:hidden">
          <div className="flex flex-col gap-3 text-sm font-medium text-brown">
            <a href="#capabilities" onClick={() => setMobileOpen(false)}>
              Capabilities
            </a>
            <a href="#workflow" onClick={() => setMobileOpen(false)}>
              How It Works
            </a>
            <a href="#preview" onClick={() => setMobileOpen(false)}>
              Intelligence Preview
            </a>
            <Link to="/demo" onClick={() => setMobileOpen(false)} className="text-gold-dark">
              Live Jewellery ERP Demo
            </Link>
            <div className="mt-2 flex gap-2 border-t border-cream pt-3">
              {isAuthenticated ? (
                <Link to="/dashboard" className="w-full">
                  <Button variant="primary" className="w-full">
                    Open Workspace
                  </Button>
                </Link>
              ) : (
                <>
                  <Link to="/login" className="flex-1">
                    <Button variant="outline" className="w-full">
                      Login
                    </Button>
                  </Link>
                  <Link to="/register" className="flex-1">
                    <Button variant="primary" className="w-full">
                      Get Started
                    </Button>
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
