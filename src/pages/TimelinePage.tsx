import { useHouseholdData } from '@/hooks/useHouseholdData';
import { formatCurrency, formatDate, METHOD_LABELS } from '@/lib/constants';
import { ListSkeleton } from '@/components/Skeleton';
import EmptyState from '@/components/EmptyState';
import { Send, Receipt, Clock } from 'lucide-react';

interface TimelineItem {
  type: 'remittance' | 'expense';
  date: string;
  id: number;
  data: any;
}

export default function TimelinePage() {
  const { remittances, expenses, categories, loading } = useHouseholdData();

  if (loading) return <div className="space-y-4"><div className="skeleton h-8 w-48 rounded" /><ListSkeleton /></div>;

  const getCatName = (id: number) => categories.find(c => c._row_id === id)?.name || 'Unknown';
  const getCatColor = (id: number) => categories.find(c => c._row_id === id)?.color || '#888';

  // Merge and sort
  const items: TimelineItem[] = [
    ...remittances.map(r => ({ type: 'remittance' as const, date: r.date, id: r._row_id, data: r })),
    ...expenses.map(e => ({ type: 'expense' as const, date: e.date, id: e._row_id, data: e })),
  ].sort((a, b) => b.date.localeCompare(a.date));

  if (items.length === 0) {
    return (
      <div>
        <h1 className="text-xl font-extrabold mb-4">Household Timeline</h1>
        <EmptyState icon={<Clock className="w-8 h-8 text-muted-foreground" />} title="Nothing yet" description="Remittances and expenses will appear here." />
      </div>
    );
  }

  // Group by month
  const grouped: Record<string, TimelineItem[]> = {};
  items.forEach(item => {
    const month = item.date.slice(0, 7);
    if (!grouped[month]) grouped[month] = [];
    grouped[month].push(item);
  });

  return (
    <div className="space-y-6">
      <h1 className="text-xl font-extrabold">Household Timeline</h1>

      {Object.entries(grouped).map(([month, items]) => (
        <div key={month}>
          <h2 className="text-sm font-semibold text-muted-foreground mb-3">
            {new Date(month + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}
          </h2>
          <div className="relative pl-6 border-l-2 border-border space-y-3">
            {items.map(item => (
              <div key={`${item.type}-${item.id}`} className="relative">
                {/* Dot */}
                <div className={`absolute -left-[25px] top-3 w-3 h-3 rounded-full border-2 border-background ${
                  item.type === 'remittance' ? 'bg-indigo dark:bg-indigo-light' : 'bg-accent'
                }`} />

                <div className="bg-card rounded-xl p-3 border">
                  {item.type === 'remittance' ? (
                    <div className="flex items-start gap-2">
                      <Send className="w-4 h-4 mt-0.5 text-indigo dark:text-indigo-light shrink-0" />
                      <div>
                        <div className="text-sm font-semibold">
                          {formatCurrency(item.data.amount_sent, item.data.currency_sent)} → {formatCurrency(item.data.amount_received, item.data.currency_received)}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {formatDate(item.date)} · {METHOD_LABELS[item.data.method] || item.data.method}
                        </div>
                        {item.data.note && <p className="text-xs text-muted-foreground italic mt-1">"{item.data.note}"</p>}
                      </div>
                    </div>
                  ) : (
                    <div className="flex items-start gap-2">
                      <div className="w-4 h-4 mt-0.5 rounded-full shrink-0" style={{ backgroundColor: getCatColor(item.data.category_id) }} />
                      <div>
                        <div className="text-sm font-semibold">{formatCurrency(item.data.amount, item.data.currency)}</div>
                        <div className="text-xs text-muted-foreground">
                          {formatDate(item.date)} · {getCatName(item.data.category_id)}
                        </div>
                        {item.data.note && <p className="text-xs text-muted-foreground italic mt-1">"{item.data.note}"</p>}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
