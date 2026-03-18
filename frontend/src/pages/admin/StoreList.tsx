import { useState, useEffect, useCallback } from 'react';
import api from '../../api/client';
import Layout from '../../components/Layout';
import SortableTable from '../../components/SortableTable';
import { Plus, Star, X } from 'lucide-react';

interface StoreRow {
  id: string;
  name: string;
  email: string;
  address: string;
  rating: number | null;
}

export default function StoreList() {
  const [stores, setStores] = useState<StoreRow[]>([]);
  const [filters, setFilters] = useState({ name: '', email: '', address: '' });
  const [sortBy, setSortBy] = useState('');
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [showAdd, setShowAdd] = useState(false);

  const fetchStores = useCallback(async () => {
    const params: Record<string, string> = {};
    if (filters.name) params.name = filters.name;
    if (filters.email) params.email = filters.email;
    if (filters.address) params.address = filters.address;
    if (sortBy) {
      params.sortBy = sortBy;
      params.order = order;
    }
    const { data } = await api.get('/admin/stores', { params });
    setStores(data);
  }, [filters, sortBy, order]);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  const handleSort = (key: string, ord: 'asc' | 'desc') => {
    setSortBy(key);
    setOrder(ord);
  };

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'address', label: 'Address' },
    {
      key: 'rating',
      label: 'Rating',
      render: (row: StoreRow) =>
        row.rating != null ? (
          <span className="flex items-center gap-1.5 text-accent font-semibold">
            <Star size={14} className="fill-accent" /> {row.rating} / 5
          </span>
        ) : (
          <span className="text-text-muted">No ratings</span>
        ),
    },
  ];

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
        <div>
          <p className="text-text-muted text-sm">Manage all stores in the platform</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="bg-accent text-surface px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-accent-hover transition flex items-center gap-2 shrink-0"
        >
          <Plus size={16} /> Add Store
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 mb-5">
        <input
          placeholder="Filter by name"
          value={filters.name}
          onChange={(e) => setFilters((f) => ({ ...f, name: e.target.value }))}
          className="bg-surface-card border border-border-subtle rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent/50 transition"
        />
        <input
          placeholder="Filter by email"
          value={filters.email}
          onChange={(e) => setFilters((f) => ({ ...f, email: e.target.value }))}
          className="bg-surface-card border border-border-subtle rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent/50 transition"
        />
        <input
          placeholder="Filter by address"
          value={filters.address}
          onChange={(e) => setFilters((f) => ({ ...f, address: e.target.value }))}
          className="bg-surface-card border border-border-subtle rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent/50 transition"
        />
      </div>

      <SortableTable columns={columns} data={stores} onSort={handleSort} />

      {showAdd && <AddStoreModal onClose={() => setShowAdd(false)} onCreated={() => { setShowAdd(false); fetchStores(); }} />}
    </Layout>
  );
}

function AddStoreModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [form, setForm] = useState({ name: '', email: '', address: '', ownerId: '' });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    try {
      const payload: Record<string, string> = { name: form.name, email: form.email, address: form.address };
      if (form.ownerId) payload.ownerId = form.ownerId;
      await api.post('/admin/stores', payload);
      onCreated();
    } catch (err: any) {
      if (err.response?.data?.errors) setFieldErrors(err.response.data.errors);
      else setError(err.response?.data?.error ?? 'Failed to create store');
    }
  };

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-surface-card border border-border-subtle rounded-2xl p-6 shadow-2xl max-w-md w-full mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-5">
          <h3 className="text-lg font-bold text-text-primary">Add Store</h3>
          <button onClick={onClose} className="text-text-muted hover:text-text-secondary transition">
            <X size={18} />
          </button>
        </div>
        {error && <div className="bg-negative/10 text-negative px-4 py-2.5 rounded-xl mb-4 text-sm border border-negative/20">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">Name (20-60 chars)</label>
            <input value={form.name} onChange={set('name')}
              className="w-full bg-surface-input border border-border-subtle rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent/50 transition" />
            {fieldErrors.name?.map((e, i) => <p key={i} className="text-negative text-xs mt-1">{e}</p>)}
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">Email</label>
            <input type="email" value={form.email} onChange={set('email')}
              className="w-full bg-surface-input border border-border-subtle rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent/50 transition" />
            {fieldErrors.email?.map((e, i) => <p key={i} className="text-negative text-xs mt-1">{e}</p>)}
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">Address</label>
            <textarea value={form.address} onChange={set('address')} rows={2}
              className="w-full bg-surface-input border border-border-subtle rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent/50 transition resize-none" />
            {fieldErrors.address?.map((e, i) => <p key={i} className="text-negative text-xs mt-1">{e}</p>)}
          </div>
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">Owner ID (optional)</label>
            <input value={form.ownerId} onChange={set('ownerId')}
              className="w-full bg-surface-input border border-border-subtle rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent/50 transition" />
          </div>
          <div className="flex gap-3 pt-2">
            <button type="submit" className="flex-1 bg-accent text-surface py-2.5 rounded-xl text-sm font-semibold hover:bg-accent-hover transition">Create</button>
            <button type="button" onClick={onClose} className="flex-1 bg-surface-hover text-text-secondary py-2.5 rounded-xl text-sm font-semibold hover:text-text-primary transition border border-border-subtle">Cancel</button>
          </div>
        </form>
      </div>
    </div>
  );
}
