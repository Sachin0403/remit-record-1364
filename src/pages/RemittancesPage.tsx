import { useState } from 'react';
import { useHouseholdData } from '@/hooks/useHouseholdData';
import { formatCurrency, formatDate, METHOD_LABELS, METHOD_OPTIONS } from '@/lib/constants';
import { ListSkeleton } from '@/components/Skeleton';
import EmptyState from '@/components/EmptyState';
import { Plus, Send, X, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import db from '@/lib/shared/kliv-database.js';
import functions from '@/lib/shared/kliv-functions.js';
import ConfirmDialog from '@/components/ConfirmDialog';

export default function RemittancesPage() {
  const { household, remittances, loading, refresh } = useHouseholdData();
  const [showForm, setShowForm] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [saving, setSaving] = useState(false);

  const currSent = household?.currency_sent || 'KWD';
  const currRcv = household?.currency_received || 'PHP';

  const [form, setForm] = useState({
    amount_sent: '',
    amount_received: '',
    fx_rate: '',
    fee: '',
    method: 'wise',
    date: new Date().toISOString().slice(0, 10),
    note: '',
  });

  const fetchRate = async () => {
    try {
      const data = await functions.get('fx-rates', { from: currSent, to: currRcv });
      console.log('FX rate:', data);
      if (data.rate) {
        const rate = data.rate;
        setForm(f => ({
          ...f,
          fx_rate: String(rate),
          amount_received: f.amount_sent ? String(Math.round(parseFloat(f.amount_sent) * rate)) : '',
        }));
        toast.info(`Approximate rate: 1 ${currSent} = ${rate} ${currRcv}`);
      }
    } catch (err) {
      console.log('FX fetch error:', err);
    }
  };

  const updateAmount = (field: string, value: string) => {
    const newForm = { ...form, [field]: value };
    if (field === 'amount_sent' && newForm.fx_rate) {
      newForm.amount_received = String(Math.round(parseFloat(value || '0') * parseFloat(newForm.fx_rate)));
    }
    if (field === 'fx_rate' && newForm.amount_sent) {
      newForm.amount_received = String(Math.round(parseFloat(newForm.amount_sent || '0') * parseFloat(value || '0')));
    }
    setForm(newForm);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.amount_sent || !form.amount_received || !form.fx_rate) {
      toast.error('Please fill required fields');
      return;
    }
    setSaving(true);
    try {
      await db.insert('remittances', {
        household_id: household!._row_id,
        amount_sent: parseFloat(form.amount_sent),
        currency_sent: currSent,
        amount_received: parseFloat(form.amount_received),
        currency_received: currRcv,
        fx_rate: parseFloat(form.fx_rate),
        fee: parseFloat(form.fee || '0'),
        fee_currency: currSent,
        method: form.method,
        date: form.date,
        note: form.note,
        team_uuid: household!.team_uuid,
      });
      toast.success('Remittance logged!');
      setShowForm(false);
      setForm({ amount_sent: '', amount_received: '', fx_rate: '', fee: '', method: 'wise', date: new Date().toISOString().slice(0, 10), note: '' });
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
      await db.delete('remittances', { _row_id: `eq.${deleteId}` });
      toast.success('Remittance deleted');
      refresh();
    } catch (err) {
      console.error('Delete error:', err);
      toast.error('Failed to delete');
    }
    setDeleteId(null);
  };

  if (loading) return <div className="space-y-4"><div className="skeleton h-8 w-48 rounded" /><ListSkeleton /></div>;

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-extrabold">Remittances</h1>
        <button
          onClick={() => { setShowForm(true); fetchRate(); }}
          className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-primary text-primary-foreground text-sm font-semibold hover:opacity-90 transition-opacity"
        >
          <Plus className="w-4 h-4" /> Log Transfer
        </button>
      </div>

      {/* Form */}
      {showForm && (
        <form onSubmit={handleSubmit} className="bg-card rounded-xl p-4 border space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="font-semibold text-sm">New Remittance</h2>
            <button type="button" onClick={() => setShowForm(false)}><X className="w-4 h-4 text-muted-foreground" /></button>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Amount Sent ({currSent}) *</label>
              <input type="number" step="0.01" value={form.amount_sent} onChange={e => updateAmount('amount_sent', e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" placeholder="120" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">FX Rate *</label>
              <input type="number" step="0.01" value={form.fx_rate} onChange={e => updateAmount('fx_rate', e.target.value)}
                className="w-full mt-1 px-3 py-2 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" placeholder="181.50" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Amount Received ({currRcv}) *</label>
              <input type="number" step="1" value={form.amount_received} onChange={e => setForm(f => ({ ...f, amount_received: e.target.value }))}
                className="w-full mt-1 px-3 py-2 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" placeholder="21780" />
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Fee ({currSent})</label>
              <input type="number" step="0.01" value={form.fee} onChange={e => setForm(f => ({ ...f, fee: e.target.value }))}
                className="w-full mt-1 px-3 py-2 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" placeholder="1.20" />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-muted-foreground">Method</label>
              <select value={form.method} onChange={e => setForm(f => ({ ...f, method: e.target.value }))}
                className="w-full mt-1 px-3 py-2 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30">
                {METHOD_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <div>
              <label className="text-xs font-medium text-muted-foreground">Date</label>
              <input type="date" value={form.date} onChange={e => setForm(f => ({ ...f, date: e.target.value }))}
                className="w-full mt-1 px-3 py-2 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" />
            </div>
          </div>

          <div>
            <label className="text-xs font-medium text-muted-foreground">Note</label>
            <input type="text" value={form.note} onChange={e => setForm(f => ({ ...f, note: e.target.value }))}
              className="w-full mt-1 px-3 py-2 rounded-lg border bg-background text-sm focus:outline-none focus:ring-2 focus:ring-primary/30" placeholder="Monthly padala" />
          </div>

          <button type="submit" disabled={saving}
            className="w-full py-2.5 rounded-lg bg-primary text-primary-foreground font-semibold text-sm hover:opacity-90 disabled:opacity-50">
            {saving ? 'Saving…' : 'Save Remittance'}
          </button>
        </form>
      )}

      {/* List */}
      {remittances.length === 0 ? (
        <EmptyState icon={<Send className="w-8 h-8 text-muted-foreground" />} title="No remittances yet" description="Log your first transfer to start tracking." />
      ) : (
        <div className="space-y-2">
          {remittances.map(r => (
            <div key={r._row_id} className="bg-card rounded-xl p-4 border flex items-start justify-between group">
              <div className="flex-1">
                <div className="font-bold text-sm">
                  {formatCurrency(r.amount_sent, r.currency_sent)} → {formatCurrency(r.amount_received, r.currency_received)}
                </div>
                <div className="text-xs text-muted-foreground mt-1 space-x-2">
                  <span>{formatDate(r.date)}</span>
                  <span>·</span>
                  <span>{METHOD_LABELS[r.method] || r.method}</span>
                  <span>·</span>
                  <span>Rate {r.fx_rate}</span>
                  {r.fee > 0 && <><span>·</span><span>Fee {formatCurrency(r.fee, r.fee_currency)}</span></>}
                </div>
                {r.note && <p className="text-xs text-muted-foreground mt-1 italic">"{r.note}"</p>}
              </div>
              <button onClick={() => setDeleteId(r._row_id)} className="p-1.5 rounded-lg opacity-0 group-hover:opacity-100 hover:bg-destructive/10 transition-all">
                <Trash2 className="w-4 h-4 text-destructive" />
              </button>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={deleteId !== null}
        onClose={() => setDeleteId(null)}
        onConfirm={handleDelete}
        title="Delete remittance?"
        description="This will permanently remove this transfer record."
      />
    </div>
  );
}
