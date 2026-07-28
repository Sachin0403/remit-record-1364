import { Link } from 'react-router-dom';
import { Home, MapPin } from 'lucide-react';

export default function NotFound() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-background px-4">
      <div className="text-center max-w-sm">
        <div className="w-20 h-20 rounded-2xl bg-primary/10 flex items-center justify-center mx-auto mb-6">
          <MapPin className="w-10 h-10 text-primary" />
        </div>
        <h1 className="text-4xl font-extrabold mb-2">404</h1>
        <p className="text-muted-foreground mb-6">
          This page doesn't exist — like a remittance that never arrived. Let's get you back on track.
        </p>
        <Link to="/" className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 transition-opacity">
          <Home className="w-4 h-4" /> Go Home
        </Link>
      </div>
    </div>
  );
}
