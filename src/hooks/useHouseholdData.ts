import { useState, useEffect, useCallback } from 'react';
import db from '@/lib/shared/kliv-database.js';

export interface Household {
  _row_id: number;
  name: string;
  sender_city: string;
  sender_country: string;
  family_city: string;
  family_country: string;
  currency_sent: string;
  currency_received: string;
}

export interface Member {
  _row_id: number;
  name: string;
  role: string;
  relationship: string;
  user_uuid: string;
}

export interface Category {
  _row_id: number;
  name: string;
  icon: string;
  color: string;
}

export interface Remittance {
  _row_id: number;
  amount_sent: number;
  currency_sent: string;
  amount_received: number;
  currency_received: string;
  fx_rate: number;
  fee: number;
  fee_currency: string;
  method: string;
  date: string;
  note: string;
  _created_at: number;
}

export interface Expense {
  _row_id: number;
  category_id: number;
  amount: number;
  currency: string;
  date: string;
  note: string;
  remittance_id: number | null;
  _created_by: string;
  _created_at: number;
}

export interface Allocation {
  _row_id: number;
  category_id: number;
  target_percent: number;
  target_amount: number | null;
}

export function useHouseholdData() {
  const [household, setHousehold] = useState<Household | null>(null);
  const [members, setMembers] = useState<Member[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [remittances, setRemittances] = useState<Remittance[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [allocations, setAllocations] = useState<Allocation[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => setRefreshKey(k => k + 1), []);

  useEffect(() => {
    let cancelled = false;
    async function load() {
      setLoading(true);
      try {
        const [h, m, c, r, e, a] = await Promise.all([
          db.query('households', { limit: '1' }),
          db.query('members', { order: '_row_id.asc' }),
          db.query('categories', { order: '_row_id.asc' }),
          db.query('remittances', { order: 'date.desc' }),
          db.query('expenses', { order: 'date.desc' }),
          db.query('agreed_allocations', {}),
        ]);
        if (cancelled) return;
        console.log('Loaded household data:', { h, m, c, r, e, a });
        setHousehold(h[0] || null);
        setMembers(m);
        setCategories(c);
        setRemittances(r);
        setExpenses(e);
        setAllocations(a);
      } catch (err) {
        console.error('Error loading data:', err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }
    load();
    return () => { cancelled = true; };
  }, [refreshKey]);

  return { household, members, categories, remittances, expenses, allocations, loading, refresh };
}
