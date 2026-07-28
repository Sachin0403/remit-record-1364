import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import auth from '@/lib/shared/kliv-auth.js';

interface AuthUser {
  userUuid: string;
  email: string;
  firstName: string;
  lastName: string;
  teamUuid: string;
  userMetadata: Record<string, any>;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
  role: 'sender' | 'tracker' | 'viewer' | null;
}

const AuthContext = createContext<AuthContextType>({
  user: null,
  loading: true,
  signIn: async () => {},
  signOut: async () => {},
  role: null,
});

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    auth.getUser().then((u: any) => {
      setUser(u);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const signIn = async (email: string, password: string) => {
    const u = await auth.signIn(email, password);
    setUser(u);
  };

  const signOut = async () => {
    await auth.signOut();
    setUser(null);
  };

  const role = user?.userMetadata?.role || null;

  return (
    <AuthContext.Provider value={{ user, loading, signIn, signOut, role }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  return useContext(AuthContext);
}
