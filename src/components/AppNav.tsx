import { useAuth } from '@/lib/auth-context';
import { useDarkMode } from '@/lib/dark-mode';
import { NavLink, useNavigate } from 'react-router-dom';
import { Home, Send, Receipt, Clock, PieChart, Moon, Sun, LogOut, Menu, X } from 'lucide-react';
import { useState } from 'react';

export default function AppNav() {
  const { user, signOut, role } = useAuth();
  const { theme, toggle } = useDarkMode();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);

  const handleSignOut = async () => {
    await signOut();
    navigate('/');
  };

  const links = [
    { to: '/dashboard', label: 'Home', icon: Home },
    ...(role === 'sender' ? [{ to: '/remittances', label: 'Remittances', icon: Send }] : []),
    ...(role === 'sender' || role === 'tracker' ? [{ to: '/expenses', label: 'Expenses', icon: Receipt }] : []),
    { to: '/timeline', label: 'Timeline', icon: Clock },
    { to: '/allocation', label: 'Allocation', icon: PieChart },
  ];

  const navLinkClass = ({ isActive }: { isActive: boolean }) =>
    `flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
      isActive ? 'bg-primary text-primary-foreground' : 'text-foreground/70 hover:bg-secondary'
    }`;

  return (
    <>
      {/* Mobile top bar */}
      <header className="lg:hidden fixed top-0 left-0 right-0 z-50 bg-card/95 backdrop-blur-sm border-b px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold text-sm">R</span>
          </div>
          <span className="font-bold text-sm">Remit Record</span>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={toggle} className="p-2 rounded-lg hover:bg-secondary">
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
          </button>
          <button onClick={() => setOpen(!open)} className="p-2 rounded-lg hover:bg-secondary">
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile slide menu */}
      {open && (
        <div className="lg:hidden fixed inset-0 z-40 bg-black/40" onClick={() => setOpen(false)}>
          <nav className="absolute right-0 top-0 bottom-0 w-64 bg-card border-l p-4 pt-16 space-y-1" onClick={e => e.stopPropagation()}>
            <div className="px-3 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider mb-2">
              {user?.firstName} {user?.lastName}
            </div>
            <div className="px-3 py-1 text-xs text-muted-foreground mb-4 capitalize">
              {role} account
            </div>
            {links.map(l => (
              <NavLink key={l.to} to={l.to} className={navLinkClass} onClick={() => setOpen(false)}>
                <l.icon className="w-4 h-4" /> {l.label}
              </NavLink>
            ))}
            <hr className="my-3" />
            <button onClick={handleSignOut} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-destructive hover:bg-secondary w-full">
              <LogOut className="w-4 h-4" /> Sign out
            </button>
          </nav>
        </div>
      )}

      {/* Desktop sidebar */}
      <aside className="hidden lg:flex fixed left-0 top-0 bottom-0 w-60 bg-card border-r flex-col z-40">
        <div className="p-5 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-primary flex items-center justify-center">
            <span className="text-primary-foreground font-bold">R</span>
          </div>
          <div>
            <div className="font-bold text-sm">Remit Record</div>
            <div className="text-xs text-muted-foreground">Household tracker</div>
          </div>
        </div>

        <div className="px-5 py-2 text-xs text-muted-foreground">
          {user?.firstName} {user?.lastName} · <span className="capitalize">{role}</span>
        </div>

        <nav className="flex-1 px-3 py-2 space-y-1">
          {links.map(l => (
            <NavLink key={l.to} to={l.to} className={navLinkClass}>
              <l.icon className="w-4 h-4" /> {l.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-3 space-y-1 border-t">
          <button onClick={toggle} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm hover:bg-secondary w-full text-foreground/70">
            {theme === 'dark' ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            {theme === 'dark' ? 'Light mode' : 'Dark mode'}
          </button>
          <button onClick={handleSignOut} className="flex items-center gap-2 px-3 py-2 rounded-lg text-sm text-destructive hover:bg-secondary w-full">
            <LogOut className="w-4 h-4" /> Sign out
          </button>
        </div>
      </aside>
    </>
  );
}
