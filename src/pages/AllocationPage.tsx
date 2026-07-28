import { useState } from 'react';
import { useHouseholdData } from '@/hooks/useHouseholdData';
import { formatCurrency } from '@/lib/constants';
import { CardSkeleton } from '@/components/Skeleton';
import EmptyState from '@/components/EmptyState';
import { PieChart, ChevronLeft, ChevronRight } from 'lucide-react';

export default function AllocationPage() {
  const { household, categories, remittances, expenses, allocations, loading } = useHouseholdData();

  // Month navigation
  const allMonths = [...new Set([
    ...remittances.map(r => r.date.slice(0, 7)),
    ...expenses.map(e => e.date.slice(0, 7)),
  ])].sort();

  const [monthIdx, setMonthIdx] = useState(allMonths.length - 1);

  if (loading) return <div className="space-y-4"><div className="skeleton h-8 w-48 rounded" /><CardSkeleton /><CardSkeleton /></div>;

  const currRcv = household?.currency_received || 'PHP';
  const currSent = household?.currency_sent || 'KWD';

  if (allMonths.length === 0) {
    return (
      <div>
        <h1 className="text-xl font-extrabold mb-4">Spending Allocation</h1>
        <EmptyState icon={<PieChart className="w-8 h-8 text-muted-foreground" />} title="No data yet" description="Log some remittances and expenses to see the allocation view." />
      </div>
    );
  }

  const currentMonth = allMonths[Math.max(0, Math.min(monthIdx, allMonths.length - 1))];
  const monthLabel = new Date(currentMonth + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' });

  const monthRemittances = remittances.filter(r => r.date.startsWith(currentMonth));
  const monthExpenses = expenses.filter(e => e.date.startsWith(currentMonth));
  const totalReceived = monthRemittances.reduce((s, r) => s + r.amount_received, 0);
  const totalSent = monthRemittances.reduce((s, r) => s + r.amount_sent, 0);
  const totalSpent = monthExpenses.reduce((s, e) => s + e.amount, 0);

  const catData = categories.map(cat => {
    const spent = monthExpenses.filter(e => e.category_id === cat._row_id).reduce((s, e) => s + e.amount, 0);
    const alloc = allocations.find(a => a.category_id === cat._row_id);
    const targetPct = alloc?.target_percent || 0;
    const targetAmount = totalReceived > 0 ? (targetPct / 100) * totalReceived : 0;
    const actualPct = totalReceived > 0 ? (spent / totalReceived) * 100 : 0;
    return { ...cat, spent, targetPct, targetAmount, actualPct };
  });

  const unaccounted = totalReceived - totalSpent;

  // Simple donut SVG
  const donutData = catData.filter(c => c.spent > 0);
  let cumulativeAngle = 0;

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-extrabold">Spending Allocation</h1>

      {/* Month nav */}
      <div className="flex items-center justify-between bg-card rounded-xl p-3 border">
        <button onClick={() => setMonthIdx(i => Math.max(0, i - 1))} disabled={monthIdx <= 0}
          className="p-1.5 rounded-lg hover:bg-secondary disabled:opacity-30 transition-colors">
          <ChevronLeft className="w-4 h-4" />
        </button>
        <div className="text-center">
          <div className="font-semibold text-sm">{monthLabel}</div>
          <div className="text-xs text-muted-foreground">
            {formatCurrency(totalSent, currSent)} sent → {formatCurrency(totalReceived, currRcv)} received
          </div>
        </div>
        <button onClick={() => setMonthIdx(i => Math.min(allMonths.length - 1, i + 1))} disabled={monthIdx >= allMonths.length - 1}
          className="p-1.5 rounded-lg hover:bg-secondary disabled:opacity-30 transition-colors">
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Visual donut */}
      {totalSpent > 0 && (
        <div className="flex justify-center">
          <svg viewBox="0 0 200 200" className="w-48 h-48">
            {donutData.map((cat, i) => {
              const pct = cat.spent / totalSpent;
              const angle = pct * 360;
              const startAngle = cumulativeAngle;
              cumulativeAngle += angle;

              const start = polarToCartesian(100, 100, 70, startAngle);
              const end = polarToCartesian(100, 100, 70, startAngle + angle - 0.5);
              const largeArc = angle > 180 ? 1 : 0;

              const startI = polarToCartesian(100, 100, 45, startAngle);
              const endI = polarToCartesian(100, 100, 45, startAngle + angle - 0.5);

              const d = `M ${start.x} ${start.y} A 70 70 0 ${largeArc} 1 ${end.x} ${end.y} L ${endI.x} ${endI.y} A 45 45 0 ${largeArc} 0 ${startI.x} ${startI.y} Z`;

              return <path key={cat._row_id} d={d} fill={cat.color} opacity={0.85} />;
            })}
            <text x="100" y="95" textAnchor="middle" className="fill-foreground text-sm font-bold" fontSize="14">
              {formatCurrency(totalSpent, currRcv)}
            </text>
            <text x="100" y="112" textAnchor="middle" className="fill-muted-foreground" fontSize="10">
              of {formatCurrency(totalReceived, currRcv)}
            </text>
          </svg>
        </div>
      )}

      {/* Category breakdown */}
      <div className="space-y-3">
        {catData.map(cat => {
          const overBudget = cat.targetAmount > 0 && cat.spent > cat.targetAmount;
          return (
            <div key={cat._row_id} className="bg-card rounded-xl p-4 border">
              <div className="flex items-center justify-between mb-2">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: cat.color }} />
                  <span className="text-sm font-semibold">{cat.name}</span>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold">{formatCurrency(cat.spent, currRcv)}</div>
                  {cat.targetPct > 0 && (
                    <div className={`text-xs ${overBudget ? 'text-destructive' : 'text-muted-foreground'}`}>
                      Target: {cat.targetPct}% ({formatCurrency(cat.targetAmount, currRcv)})
                    </div>
                  )}
                </div>
              </div>
              {cat.targetAmount > 0 && (
                <div className="h-2 rounded-full bg-secondary overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500"
                    style={{
                      width: `${Math.min(100, (cat.spent / cat.targetAmount) * 100)}%`,
                      backgroundColor: overBudget ? 'var(--color-destructive)' : cat.color,
                    }}
                  />
                </div>
              )}
              <div className="text-xs text-muted-foreground mt-1">
                {cat.actualPct.toFixed(1)}% of received
              </div>
            </div>
          );
        })}
      </div>

      {/* Unaccounted */}
      <div className="bg-card rounded-xl p-4 border">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-muted-foreground">Unaccounted / Remaining</span>
          <span className={`text-sm font-bold ${unaccounted >= 0 ? 'text-green dark:text-green-light' : 'text-destructive'}`}>
            {formatCurrency(unaccounted, currRcv)}
          </span>
        </div>
      </div>
    </div>
  );
}

function polarToCartesian(cx: number, cy: number, r: number, angleDeg: number) {
  const rad = ((angleDeg - 90) * Math.PI) / 180;
  return { x: cx + r * Math.cos(rad), y: cy + r * Math.sin(rad) };
}
