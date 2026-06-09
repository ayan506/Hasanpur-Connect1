import { Link } from "wouter";
import { MapPin, Home, Search, Building2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import Layout from "@/components/layout/Layout";

export default function NotFound() {
  return (
    <Layout>
      <div className="min-h-[80vh] flex items-center justify-center px-4">
        <div className="text-center max-w-md">
          <div className="mb-8">
            <MapPin className="w-16 h-16 text-primary mx-auto mb-4 opacity-60" />
            <h1 className="text-6xl font-bold text-muted-foreground/30 mb-2">404</h1>
            <h2 className="text-2xl font-bold mb-1">Page Not Found</h2>
            <p className="text-muted-foreground text-sm mb-1">यह पेज नहीं मिला</p>
            <p className="text-muted-foreground mt-3">
              The page you're looking for doesn't exist or may have been moved.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link href="/">
              <Button size="lg">
                <Home className="w-4 h-4 mr-2" /> Go to Homepage
              </Button>
            </Link>
            <Link href="/search">
              <Button variant="outline" size="lg">
                <Search className="w-4 h-4 mr-2" /> Browse Businesses
              </Button>
            </Link>
          </div>

          <div className="mt-8 p-4 bg-muted/40 rounded-xl">
            <div className="flex items-center justify-center gap-2 mb-3">
              <Building2 className="w-4 h-4 text-primary" />
              <span className="text-sm font-medium">Looking for a local business?</span>
            </div>
            <p className="text-xs text-muted-foreground mb-3">Search from hundreds of local businesses in Hasanpur</p>
            <Link href="/search">
              <Button variant="secondary" size="sm" className="w-full">Search Businesses</Button>
            </Link>
          </div>
        </div>
      </div>
    </Layout>
  );
}
