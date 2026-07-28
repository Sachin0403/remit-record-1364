import { useState } from 'react';
import { useAuth } from '@/lib/auth-context';
import { useHouseholdData } from '@/hooks/useHouseholdData';
import { formatCurrency, formatDate } from '@/lib/constants';
import { ListSkeleton } from '@/components/Skeleton';
import EmptyState from '@/components/EmptyState';
import { Plus, Receipt, X, Trash2, Filter } from 'lucide-react';
import { toast } from 'sonner';
import db from '@/lib/shared/kliv-database.js';
import ConfirmDialog from '@/components/ConfirmDialog';

export default function ExpensesPage() {
  const { role } = useAuth();
  const { household, categories, expenses, remittances, loading, refresh } = useHouseholdData();
  const [showForm, setShowForm] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);
  const [filterCat, setFilterCat] = useState<number | null>(null);
  const [filterMonth, setFilterMonth] = useState('');

  const currRcv = household?.currency_received || 'PHP';
  const canEdit = role === 'sender' || role === 'tracker';

  const [form, setForm] = useState({
    category_id: '',
    amount: '',
    date: new Date().toISOString().slice(0, 10),
    note: '',
    remittance_id: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.category_id || !form.amount) {
      toast.error('Please fill required fields');
      return;
    }
    setSaving(true);
    try {
      await db.insert('expenses', {
        household_id: household!._row_id,
        category_id: parseInt(form.category_id),
        amount: parseFloat(form.amount),
        currency: currRcv,
        date: form.date,
        note: form.note,
        remittance_id: form.remittance_id ? parseInt(form.remittance_id) : null,
        team_uuid: household!.team_uuid,
      });
      toast.success('Expense logged!');
      setShowForm(false);
      setForm({ category_id: '', amount: '', date: new Date().toISOString().slice(0, 10), note: '', remittance_id: '' });
      refresh();
    } catch (err: any) {
      console.error('Insert error:', err);
      toast.error('Failed to save');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteId) return;
    try {
      await db.delete('expenses', { _row_id: `eq.${deleteId}` });
      toast.success('Expense deleted');
      refresh();
    } catch (err) {
      console.error('Delete error:', err);
      toast.error('Failed to delete');
    }
    setDeleteId(null);
  };

  const filtered = expenses.filter(e => {
    if (filterCat && e.category_id !== filterCat) return false;
    if (filterMonth && !e.date.startsWith(filterMonth)) return false;
    return true;
  });

  const getCatName = (id: number) => categories.find(c => c._row_id === id)?.name || 'Unknown';
  const getCatColor = (id: number) => categories.find(c => c._row_id === id)?.color || '#888';

  if (loading) return <div className="space-y-4"><div className="skeleton h-8 w-48 rounded" /><ListSkeleton /></div>;

  // Generate month options from existing expenses
  const months = [...new Set(expenses.map(e => e.date.slice(0, 7)))].sort().reverse();

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-extrabold">Expenses</h1>
        {canEdit && (
          <button onClick={() => setShowForm(true)}
            className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity">
            <Plus className="w-4 h-4" /> Log Expense
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        <select value={filterCat ?? ''} onChange={e => setFilterCat(e.target.value ? parseInt(e.target.value) : null)}
          className="px-3 py-1.5 rounded-lg border bg-card text-xs font-medium focus:outline-none">
          <option value="">All categories</option>
          {categories.map(c => <option key={c._row_id} value={c._row_id}>{c.name}</option>)}
        </select>
        <select value={filterMonth} onChange={e => setFilterMonth(e.target.value)}
          className="px-3 py-1.5 rounded-lg border bg-card text-xs font-medium focus:outline-none">
          <option value="">All months</option>
          {months.map(m => <option key={m} value={m}>{new Date(m + '-01').toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}</option>)}
        </select>
      </div>

      {/* Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-card rounded-xl p-4 border space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-sm">New Expense</h2>
            <button type="button" onClick={() => setShowForm(false)}><X className="w-4 h-4 text-muted-foreground" /></button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Category *</label>
              <select value={form.category_id} onChange={e => setForm(f => ({ ...f, category_id: e.target.value }))}
                className="w-full mt-1 px-3 py-2 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
                <option value="">Select…</option>
                {categories.map(c => <option key={c._row_id} value={c._row_id}>{c.name}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Amount ({currRcv}) *</label>
              <input type="number" step="1" value={form.amount} onChange={e => setForm(f => ({ ...f, amount: e.target.value }))}
                className="w-full mt-1 px-3 py-2 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" placeholder="8500" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Date</label>
              <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                className="w-full mt-1 px-3 py-2 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Linked Transfer</label>
              <select value={form.remittance_id} onChange={e => setForm(f => ({ ...f, remittance_id: e.target.value }))}
                className="w-full mt-1 px-3 py-2 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
                <option value="">None</option>
                {remittances.map(r => (
                  <option key={r._row_id} value={r._row_id}>
                    {formatDate(r.date)} — {formatCurrency(r.amount_received, r.currency_received)}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground">Note</label>
            <input type="text" value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))}
              className="w-full mt-1 px-3 py-2 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" placeholder="House rent" />
          </div>

          <button type="submit" disabled={saving}
            className="w-full py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 disabled:opacity-50">
            {saving ? 'Saving…' : 'Save Expense'}
          </button>
        </form>
      )}

      {/* List */}
      {filtered.length === 0 ? (
        <EmptyState icon={<Receipt className="w-8 h-8 text-muted-foreground" />} title="No expenses" description="Nothing logged yet for this period." />
      ) : (
        <div className="space-y-2">
          {filtered.map(exp => (
            <div key={exp._row_id} className="bg-card rounded-xl p-4 border flex items-center gap-3 group">
              <div className="w-9 h-9 rounded-full flex items-center justify-center shrink-0" style={{ backgroundColor: getCatColor(exp.category_id) + '20' }}>
                <div className="w-3 h-3 rounded-full" style={{ backgroundColor: getCatColor(exp.category_id) }} />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-sm">{formatCurrency(exp.amount, exp.currency)}</span>
                  <span className="text-xs text-muted-foreground">{formatDate(exp.date)}</span>
                </div>
                <div className="text-xs text-muted-foreground truncate">
                  {getCatName(exp.category_id)}{exp.note && ` · ${exp.note}`}
                </div>
              </div>
              {canEdit && (
                <button onClick={() => setDeleteId(exp._row_id)} className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-destructive/10 transition-all">
                  <Trash2 className="w-4 h-4 text-destructive" />
                </button>
              )}
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete expense?"
        description="This will permanently remove this expense record."
      />
    </div>
  );
}
