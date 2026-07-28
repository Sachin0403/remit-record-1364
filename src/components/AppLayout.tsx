import { Outlet } from 'react-router-dom';
import AppNav from './AppNav';

export default function AppLayout() {
  return (
    <div className="min-h-screen bg-background">
      <AppNav />
      <main className="pt-14 lg:pt-0 lg:pl-60">
        <div className="max-w-4xl mx-auto px-4 py-6 lg:py-8">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
