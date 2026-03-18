import { useState, useEffect, useCallback } from 'react';
import api from '../../api/client';
import Layout from '../../components/Layout';
import SortableTable from '../../components/SortableTable';
import { Plus, X, Eye } from 'lucide-react';

interface UserRow {
  id: string;
  name: string;
  email: string;
  address: string;
  role: string;
}

export default function UserList() {
  const [users, setUsers] = useState<UserRow[]>([]);
  const [filters, setFilters] = useState({ name: '', email: '', address: '', role: '' });
  const [sortBy, setSortBy] = useState('');
  const [order, setOrder] = useState<'asc' | 'desc'>('asc');
  const [showAdd, setShowAdd] = useState(false);
  const [selectedUser, setSelectedUser] = useState<(UserRow & { rating?: number | null }) | null>(null);

  const fetchUsers = useCallback(async () => {
    const params: Record<string, string> = {};
    if (filters.name) params.name = filters.name;
    if (filters.email) params.email = filters.email;
    if (filters.address) params.address = filters.address;
    if (filters.role) params.role = filters.role;
    if (sortBy) {
      params.sortBy = sortBy;
      params.order = order;
    }
    const { data } = await api.get('/admin/users', { params });
    setUsers(data);
  }, [filters, sortBy, order]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const handleSort = (key: string, ord: 'asc' | 'desc') => {
    setSortBy(key);
    setOrder(ord);
  };

  const viewUser = async (id: string) => {
    const { data } = await api.get(`/admin/users/${id}`);
    setSelectedUser(data);
  };

  const columns = [
    { key: 'name', label: 'Name' },
    { key: 'email', label: 'Email' },
    { key: 'address', label: 'Address' },
    {
      key: 'role',
      label: 'Role',
      render: (row: UserRow) => (
        <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
          row.role === 'ADMIN' ? 'bg-blue-500/15 text-blue-400'
          : row.role === 'STORE_OWNER' ? 'bg-amber-500/15 text-amber-400'
          : 'bg-emerald-500/15 text-emerald-400'
        }`}>
          {row.role.replace('_', ' ')}
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Actions',
      sortable: false,
      render: (row: UserRow) => (
        <button onClick={() => viewUser(row.id)} className="text-accent hover:text-accent-hover transition flex items-center gap-1 text-sm">
          <Eye size={14} /> View
        </button>
      ),
    },
  ];

  return (
    <Layout>
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 mb-6">
        <div>
          <p className="text-text-muted text-sm">Manage all users in the platform</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="bg-accent text-surface px-4 py-2.5 rounded-xl text-sm font-semibold hover:bg-accent-hover transition flex items-center gap-2 shrink-0"
        >
          <Plus size={16} /> Add User
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 mb-5">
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
        <select
          value={filters.role}
          onChange={(e) => setFilters((f) => ({ ...f, role: e.target.value }))}
          className="bg-surface-card border border-border-subtle rounded-xl px-4 py-2.5 text-sm text-text-primary focus:outline-none focus:border-accent/50 transition appearance-none cursor-pointer"
        >
          <option value="">All Roles</option>
          <option value="ADMIN">Admin</option>
          <option value="USER">User</option>
          <option value="STORE_OWNER">Store Owner</option>
        </select>
      </div>

      <SortableTable columns={columns} data={users} onSort={handleSort} />

      {selectedUser && (
        <Modal onClose={() => setSelectedUser(null)}>
          <h3 className="text-lg font-bold text-text-primary mb-5">User Details</h3>
          <dl className="space-y-3 text-sm">
            <Dd label="Name">{selectedUser.name}</Dd>
            <Dd label="Email">{selectedUser.email}</Dd>
            <Dd label="Address">{selectedUser.address}</Dd>
            <Dd label="Role">
              <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                selectedUser.role === 'ADMIN' ? 'bg-blue-500/15 text-blue-400'
                : selectedUser.role === 'STORE_OWNER' ? 'bg-amber-500/15 text-amber-400'
                : 'bg-emerald-500/15 text-emerald-400'
              }`}>
                {selectedUser.role.replace('_', ' ')}
              </span>
            </Dd>
            {selectedUser.role === 'STORE_OWNER' && (
              <Dd label="Rating">
                {selectedUser.rating != null
                  ? <span className="text-accent font-semibold">{selectedUser.rating}</span>
                  : <span className="text-text-muted">No ratings yet</span>}
              </Dd>
            )}
          </dl>
        </Modal>
      )}

      {showAdd && <AddUserModal onClose={() => setShowAdd(false)} onCreated={() => { setShowAdd(false); fetchUsers(); }} />}
    </Layout>
  );
}

function Modal({ children, onClose }: { children: React.ReactNode; onClose: () => void }) {
  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-surface-card border border-border-subtle rounded-2xl p-6 shadow-2xl max-w-md w-full mx-4" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-start justify-between mb-2">
          <div className="flex-1">{children}</div>
        </div>
        <button onClick={onClose} className="mt-4 text-sm text-text-muted hover:text-text-secondary transition flex items-center gap-1">
          <X size={14} /> Close
        </button>
      </div>
    </div>
  );
}

function Dd({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex gap-2 items-center">
      <dt className="font-medium text-text-muted w-20">{label}:</dt>
      <dd className="text-text-primary">{children}</dd>
    </div>
  );
}

function AddUserModal({ onClose, onCreated }: { onClose: () => void; onCreated: () => void }) {
  const [form, setForm] = useState({ name: '', email: '', address: '', password: '', role: 'USER' });
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string[]>>({});

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFieldErrors({});
    try {
      await api.post('/admin/users', form);
      onCreated();
    } catch (err: any) {
      if (err.response?.data?.errors) setFieldErrors(err.response.data.errors);
      else setError(err.response?.data?.error ?? 'Failed to create user');
    }
  };

  const set = (key: string) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) =>
    setForm((prev) => ({ ...prev, [key]: e.target.value }));

  return (
    <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50" onClick={onClose}>
      <div className="bg-surface-card border border-border-subtle rounded-2xl p-6 shadow-2xl max-w-md w-full mx-4" onClick={(e) => e.stopPropagation()}>
        <h3 className="text-lg font-bold text-text-primary mb-5">Add User</h3>
        {error && <div className="bg-negative/10 text-negative px-4 py-2.5 rounded-xl mb-4 text-sm border border-negative/20">{error}</div>}
        <form onSubmit={handleSubmit} className="space-y-4">
          <FormField label="Name (20-60 chars)" value={form.name} onChange={set('name')} errors={fieldErrors.name} />
          <FormField label="Email" type="email" value={form.email} onChange={set('email')} errors={fieldErrors.email} />
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">Address</label>
            <textarea value={form.address} onChange={set('address')} rows={2}
              className="w-full bg-surface-input border border-border-subtle rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent/50 transition resize-none" />
            {fieldErrors.address?.map((e, i) => <p key={i} className="text-negative text-xs mt-1">{e}</p>)}
          </div>
          <FormField label="Password" type="password" value={form.password} onChange={set('password')} errors={fieldErrors.password} />
          <div>
            <label className="block text-sm font-medium text-text-secondary mb-1.5">Role</label>
            <select value={form.role} onChange={set('role')}
              className="w-full bg-surface-input border border-border-subtle rounded-xl px-4 py-2.5 text-sm text-text-primary focus:outline-none focus:border-accent/50 transition appearance-none cursor-pointer">
              <option value="USER">User</option>
              <option value="ADMIN">Admin</option>
              <option value="STORE_OWNER">Store Owner</option>
            </select>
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

function FormField({ label, type = 'text', value, onChange, errors }: {
  label: string; type?: string; value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; errors?: string[];
}) {
  return (
    <div>
      <label className="block text-sm font-medium text-text-secondary mb-1.5">{label}</label>
      <input type={type} value={value} onChange={onChange}
        className="w-full bg-surface-input border border-border-subtle rounded-xl px-4 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent/50 transition" />
      {errors?.map((e, i) => <p key={i} className="text-negative text-xs mt-1">{e}</p>)}
    </div>
  );
}
