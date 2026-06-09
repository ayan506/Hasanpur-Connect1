import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "wouter";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Search, Menu, X, MapPin, LogOut, Home, BookOpen, Headphones } from "lucide-react";
import { useGetSettings } from "@workspace/api-client-react";
import RequestServiceModal from "@/components/RequestServiceModal";

export default function Header() {
  const { role, logout } = useAuth();
  const { data: settings } = useGetSettings();
  const [menuOpen, setMenuOpen] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [location] = useLocation();
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => { setMenuOpen(false); }, [location]);

  useEffect(() => {
    if (!menuOpen) return;
    const handleClick = (e: MouseEvent) => {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) {
        setMenuOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClick);
    return () => document.removeEventListener("mousedown", handleClick);
  }, [menuOpen]);

  return (
    <>
      <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-6">
            <Link href="/" className="flex items-center gap-2">
              <MapPin className="h-6 w-6 text-primary" />
              <span className="font-bold text-xl text-primary tracking-tight">
                {settings?.siteName || "Hasanpur Connect"}
              </span>
            </Link>
            <nav className="hidden md:flex items-center gap-6">
              <Link href="/" className="text-sm font-medium hover:text-primary transition-colors">Home</Link>
              <Link href="/search" className="text-sm font-medium hover:text-primary transition-colors">Businesses</Link>
              <Link href="/blog" className="text-sm font-medium hover:text-primary transition-colors">Blog</Link>
            </nav>
          </div>

          <div className="flex items-center gap-2">
            <Link href="/search">
              <Button variant="ghost" size="icon" className="md:hidden">
                <Search className="h-5 w-5" />
              </Button>
            </Link>

            <div className="hidden md:flex items-center gap-2">
              <Button variant="outline" onClick={() => setShowModal(true)}>
                <Headphones className="w-4 h-4 mr-2" />
                Request a Service
              </Button>
              {role ? (
                <Button variant="ghost" onClick={logout}>
                  <LogOut className="w-4 h-4 mr-2" />
                  Logout
                </Button>
              ) : (
                <Link href="/login">
                  <Button variant="ghost">Login</Button>
                </Link>
              )}
            </div>

            <Button
              variant="ghost"
              size="icon"
              className="md:hidden"
              onClick={() => setMenuOpen(o => !o)}
              aria-label="Toggle menu"
            >
              {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
            </Button>
          </div>
        </div>

        {menuOpen && (
          <div ref={menuRef} className="md:hidden absolute top-16 left-0 right-0 bg-background border-b shadow-lg z-50 animate-in slide-in-from-top-2 duration-150">
            <nav className="container mx-auto px-4 py-3 space-y-1">
              <Link href="/" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted transition-colors text-sm font-medium">
                <Home className="w-4 h-4" /> Home
              </Link>
              <Link href="/search" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted transition-colors text-sm font-medium">
                <Search className="w-4 h-4" /> Browse Businesses
              </Link>
              <Link href="/blog" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted transition-colors text-sm font-medium">
                <BookOpen className="w-4 h-4" /> Blog
              </Link>
              <div className="border-t my-1" />
              <button
                onClick={() => { setMenuOpen(false); setShowModal(true); }}
                className="flex w-full items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted transition-colors text-sm font-medium"
              >
                <Headphones className="w-4 h-4" /> Request a Service
              </button>
              <div className="border-t my-1" />
              {role ? (
                <button
                  onClick={() => { logout(); setMenuOpen(false); }}
                  className="flex w-full items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted transition-colors text-sm font-medium text-red-500"
                >
                  <LogOut className="w-4 h-4" /> Logout
                </button>
              ) : (
                <Link href="/login" className="flex items-center gap-3 px-3 py-2.5 rounded-lg hover:bg-muted transition-colors text-sm font-medium">
                  <LogOut className="w-4 h-4 rotate-180" /> Login
                </Link>
              )}
            </nav>
          </div>
        )}
      </header>

      <RequestServiceModal open={showModal} onClose={() => setShowModal(false)} />
    </>
  );
}
