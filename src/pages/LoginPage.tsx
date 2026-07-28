import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useNavigate } from 'react-router-dom';
import { Send, Users, Eye, Moon, Sun } from 'lucide-react';
import { useDarkMode } from '@/lib/dark-mode';
import { toast } from 'sonner';

export default function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const { theme, toggle } = useDarkMode();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) { toast.error('Please fill in both fields'); return; }
    setLoading(true);
    try {
      await signIn(email, password);
      navigate('/dashboard');
    } catch (err: any) {
      console.log('Login error:', err);
      toast.error(err.message?.includes('bad_credentials') ? 'Wrong email or password' : 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const demoLogin = async (demoEmail: string, demoPassword: string) => {
    setLoading(true);
    try {
      await signIn(demoEmail, demoPassword);
      navigate('/dashboard');
    } catch (err: any) {
      console.log('Demo login error:', err);
      toast.error('Demo login failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col">
      {/* Theme toggle */}
      <div className="absolute top-4 right-4 z-10">
        <button onClick={toggle} className="p-2 rounded-lg bg-card border hover:bg-secondary transition-colors">
          {theme === 'dark' ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
        </button>
      </div>

      {/* Hero with image */}
      <div className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img
            src="https://images.pexels.com/photos/15744089/pexels-photo-15744089.jpeg?auto=compress&cs=tinysrgb&fit=crop&h=627&w=1200"
            alt="Kuwait City skyline"
            className="w-full h-full object-cover opacity-20 dark:opacity-10"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-background/60 to-background" />
        </div>

        <div className="relative px-4 pt-12 pb-8 text-center max-w-md mx-auto">
          <div className="w-14 h-14 rounded-2xl bg-primary flex items-center justify-center mx-auto mb-4">
            <span className="text-primary-foreground font-extrabold text-xl">R</span>
          </div>
          <h1 className="text-2xl font-extrabold mb-2">Remit Record</h1>
          <p className="text-muted-foreground text-sm leading-relaxed">
            Track what you send. See where it goes.<br/>
            One household, complete transparency.
          </p>
        </div>
      </div>

      {/* Login form */}
      <div className="flex-1 flex flex-col items-center px-4 pb-8">
        <div className="w-full max-w-sm">
          <form onSubmit={handleSubmit} className="space-y-4 mb-8">
            <div>
              <label className="text-sm font-medium mb-1 block">Email</label>
              <input
                type="email"
                value={email}
                onChange={e => setEmail(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                placeholder="your@email.com"
              />
            </div>
            <div>
              <label className="text-sm font-medium mb-1 block">Password</label>
              <input
                type="password"
                value={password}
                onChange={e => setPassword(e.target.value)}
                className="w-full px-3 py-2.5 rounded-lg border bg-card text-sm focus:outline-none focus:ring-2 focus:ring-primary/30"
                placeholder="••••••••"
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              className="w-full py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 transition-opacity disabled:opacity-50"
            >
              {loading ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          {/* Demo logins */}
          <div className="space-y-3">
            <p className="text-xs text-center text-muted-foreground font-semibold uppercase tracking-wider">Demo Accounts</p>

            <button
              onClick={() => demoLogin('rita.dimaapi@gmail.com', 'RitaDemo2024!')}
              disabled={loading}
              className="w-full flex items-center gap-3 p-3 rounded-xl border bg-card hover:bg-secondary/60 transition-colors text-left"
            >
              <div className="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900/30 flex items-center justify-center">
                <Send className="w-4 h-4 text-indigo-600 dark:text-indigo-400" />
              </div>
              <div>
                <div className="text-sm font-semibold">Rita Dimaapi</div>
                <div className="text-xs text-muted-foreground">Sender · Nurse in Kuwait City</div>
              </div>
            </button>

            <button
              onClick={() => demoLogin('benjie.dimaapi@gmail.com', 'BenjieDemo2024!')}
              disabled={loading}
              className="w-full flex items-center gap-3 p-3 rounded-xl border bg-card hover:bg-secondary/60 transition-colors text-left"
            >
              <div className="w-10 h-10 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center">
                <Users className="w-4 h-4 text-green-600 dark:text-green-400" />
              </div>
              <div>
                <div className="text-sm font-semibold">Benjie Dimaapi</div>
                <div className="text-xs text-muted-foreground">Family Tracker · Naga City, PH</div>
              </div>
            </button>
          </div>

          {/* Footer */}
          <p className="text-[10px] text-muted-foreground text-center mt-8 leading-relaxed">
            Photos: Optical Chemist (Pexels). Built for Filipino families abroad.
          </p>
        </div>
      </div>
    </div>
  );
}
