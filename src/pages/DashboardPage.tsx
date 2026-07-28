import { useAuth } from '@/lib/auth-context';
import { useHouseholdData } from '@/hooks/useHouseholdData';
import { formatCurrency, formatDate, METHOD_LABELS } from '@/lib/constants';
import { CardSkeleton } from '@/components/Skeleton';
import { Send, Receipt, TrendingUp, Users, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function DashboardPage() {
  const { user, role } = useAuth();
  const { household, remittances, expenses, categories, allocations, loading } = useHouseholdData();

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 skeleton rounded" />
        <div className="grid grid-cols-2 gap-3">
          <CardSkeleton /><CardSkeleton /><CardSkeleton /><CardSkeleton />
        </div>
      </div>
    );
  }

  const totalSent = remittances.reduce((s, r) => s + r.amount_sent, 0);
  const totalReceived = remittances.reduce((s, r) => s + r.amount_received, 0);
  const totalExpensed = expenses.reduce((s, e) => s + e.amount, 0);
  const totalFees = remittances.reduce((s, r) => s + r.fee, 0);

  const currSent = household?.currency_sent || 'KWD';
  const currRcv = household?.currency_received || 'PHP';

  // Current month
  const now = new Date();
  const monthStr = now.toISOString().slice(0, 7);
  const monthRemittances = remittances.filter(r => r.date.startsWith(monthStr));
  const monthExpenses = expenses.filter(e => e.date.startsWith(monthStr));
  const monthReceived = monthRemittances.reduce((s, r) => s + r.amount_received, 0);
  const monthSpent = monthExpenses.reduce((s, e) => s + e.amount, 0);

  const latestRemittance = remittances[0];

  // Category breakdown for this month
  const catBreakdown = categories.map(cat => {
    const spent = monthExpenses.filter(e => e.category_id === cat._row_id).reduce((s, e) => s + e.amount, 0);
    const alloc = allocations.find(a => a.category_id === cat._row_id);
    const target = alloc && monthReceived > 0 ? (alloc.target_percent / 100) * monthReceived : 0;
    return { ...cat, spent, target, percent: monthReceived > 0 ? (spent / monthReceived) * 100 : 0 };
  }).filter(c => c.spent > 0 || c.target > 0);

  return (
    <div className="space-y-6">
      {/* Greeting */}
      <div>
        <h1 className="text-xl font-extrabold">
          {role === 'sender' ? `Hi ${user?.firstName} 👋` : `Welcome, ${user?.firstName}`}
        </h1>
        <p className="text-sm text-muted-foreground mt-1">
          {role === 'sender'
            ? `${household?.sender_city} → ${household?.family_city}`
            : `${household?.family_city}, ${household?.family_country}`
          }
        </p>
      </div>

      {/* Summary cards */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-card rounded-xl p-4 border">
          <div className="flex items-center gap-2 text-muted-foreground text-xs font-medium mb-1">
            <Send className="w-3.5 h-3.5" /> Total Sent
          </div>
          <div className="text-lg font-bold">{formatCurrency(totalSent, currSent)}</div>
          <div className="text-xs text-muted-foreground">{remittances.length} transfers</div>
        </div>

        <div className="bg-card rounded-xl p-4 border">
          <div className="flex items-center gap-2 text-muted-foreground text-xs font-medium mb-1">
            <TrendingUp className="w-3.5 h-3.5" /> Total Received
          </div>
          <div className="text-lg font-bold">{formatCurrency(totalReceived, currRcv)}</div>
          <div className="text-xs text-muted-foreground">{formatCurrency(totalFees, currSent)} in fees</div>
        </div>

        <div className="bg-card rounded-xl p-4 border">
          <div className="flex items-center gap-2 text-muted-foreground text-xs font-medium mb-1">
            <Receipt className="w-3.5 h-3.5" /> This Month
          </div>
          <div className="text-lg font-bold">{formatCurrency(monthSpent, currRcv)}</div>
          <div className="text-xs text-muted-foreground">
            of {formatCurrency(monthReceived, currRcv)} received
          </div>
        </div>

        <div className="bg-card rounded-xl p-4 border">
          <div className="flex items-center gap-2 text-muted-foreground text-xs font-medium mb-1">
            <Users className="w-3.5 h-3.5" /> Unspent
          </div>
          <div className="text-lg font-bold text-green dark:text-green-light">
            {formatCurrency(Math.max(0, monthReceived - monthSpent), currRcv)}
          </div>
          <div className="text-xs text-muted-foreground">remaining this month</div>
        </div>
      </div>

      {/* Latest remittance */}
      {latestRemittance && (
        <div className="bg-card rounded-xl p-4 border">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-sm font-semibold">Latest Transfer</h2>
            <Link to="/remittances" className="text-xs text-primary flex items-center gap-1 hover:underline">
              View all <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="flex items-center justify-between">
            <div>
              <div className="font-bold">
                {formatCurrency(latestRemittance.amount_sent, latestRemittance.currency_sent)} → {formatCurrency(latestRemittance.amount_received, latestRemittance.currency_received)}
              </div>
              <div className="text-xs text-muted-foreground mt-1">
                {formatDate(latestRemittance.date)} · {METHOD_LABELS[latestRemittance.method] || latestRemittance.method} · Rate {latestRemittance.fx_rate}
              </div>
            </div>
          </div>
          {latestRemittance.note && (
            <p className="text-xs text-muted-foreground mt-2 italic">"{latestRemittance.note}"</p>
          )}
        </div>
      )}

      {/* This month's allocation */}
      {catBreakdown.length > 0 && (
        <div className="bg-card rounded-xl p-4 border">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold">This Month's Spending</h2>
            <Link to="/allocation" className="text-xs text-primary flex items-center gap-1 hover:underline">
              Details <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
          <div className="space-y-3">
            {catBreakdown.map(cat => (
              <div key={cat._row_id}>
                <div className="flex items-center justify-between text-xs mb-1">
                  <span className="font-medium">{cat.name}</span>
                  <span className="text-muted-foreground">
                    {formatCurrency(cat.spent, currRcv)}
                    {cat.target > 0 && ` / ${formatCurrency(cat.target, currRcv)}`}
                  </span>
                </div>
                <div className="h-2 rounded-full bg-secondary overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, cat.target > 0 ? (cat.spent / cat.target) * 100 : cat.percent)}%`,
                      backgroundColor: cat.color,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
