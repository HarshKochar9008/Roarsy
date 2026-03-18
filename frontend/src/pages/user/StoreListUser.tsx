import { useState, useEffect, useCallback } from 'react';
import api from '../../api/client';
import Layout from '../../components/Layout';
import SortableTable from '../../components/SortableTable';
import { Star } from 'lucide-react';

interface StoreRow {
  id: string;
  name: string;
  address: string;
  overallRating: number | null;
  myRating: number | null;
}

export default function StoreListUser() {
  const [stores, setStores] = useState<StoreRow[]>([]);
  const [search, setSearch] = useState({ name: '', address: '' });
  const [sortBy, setSortBy] = useState('');
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');

  const fetchStores = useCallback(async () => {
    const params: Record<string, string> = {};
    if (search.name) params.name = search.name;
    if (search.address) params.address = search.address;
    if (sortBy) {
      params.sortBy = sortBy;
      params.order = order;
    }
    const { data } = await api.get('/stores', { params });
    setStores(data);
  }, [search, sortBy, order]);

  useEffect(() => {
    fetchStores();
  }, [fetchStores]);

  const handleSort = (key: string, ord: 'asc' | 'desc') => {
    setSortBy(key);
    setOrder(ord);
  };

  const handleRate = async (storeId: string, value: number) => {
    await api.post(`/stores/${storeId}/rate`, { value });
    fetchStores();
  };

  const columns = [
    { key: 'name', label: 'Store Name' },
    { key: 'address', label: 'Address' },
    {
      key: 'overallRating',
      label: 'Overall Rating',
      render: (row: StoreRow) =>
        row.overallRating != null ? (
          <span className="flex items-center gap-1.5 text-accent font-semibold">
            <Star size={14} className="fill-accent" /> {row.overallRating} / 5
          </span>
        ) : (
          <span className="text-text-muted">No ratings</span>
        ),
    },
    {
      key: 'myRating',
      label: 'Your Rating',
      sortable: false,
      render: (row: StoreRow) =>
        row.myRating != null ? (
          <span className="text-accent font-semibold">{row.myRating} / 5</span>
        ) : (
          <span className="text-text-muted">---</span>
        ),
    },
    {
      key: 'rate',
      label: 'Rate',
      sortable: false,
      render: (row: StoreRow) => <RatingButtons current={row.myRating} onRate={(v) => handleRate(row.id, v)} />,
    },
  ];

  return (
    <Layout>
      <p className="text-text-muted text-sm mb-6">Browse and rate stores</p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-5">
        <input
          placeholder="Search by name"
          value={search.name}
          onChange={(e) => setSearch((s) => ({ ...s, name: e.target.value }))}
          className="bg-surface-card border border-border-subtle rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent/50 transition"
        />
        <input
          placeholder="Search by address"
          value={search.address}
          onChange={(e) => setSearch((s) => ({ ...s, address: e.target.value }))}
          className="bg-surface-card border border-border-subtle rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent/50 transition"
        />
      </div>

      <SortableTable columns={columns} data={stores} onSort={handleSort} />
    </Layout>
  );
}

function RatingButtons({ current, onRate }: { current: number | null; onRate: (v: number) => void }) {
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((v) => (
        <button
          key={v}
          onClick={() => onRate(v)}
          className={`w-7 h-7 sm:w-8 sm:h-8 rounded-lg text-xs font-bold transition flex items-center justify-center ${
            current === v
              ? 'bg-accent text-surface'
              : 'bg-surface-hover text-text-secondary hover:bg-accent/20 hover:text-accent border border-border-subtle'
          }`}
        >
          {v}
        </button>
      ))}
    </div>
  );
}
