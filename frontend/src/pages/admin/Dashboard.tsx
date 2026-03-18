import { useState, useEffect } from 'react';
import api from '../../api/client';
import Layout from '../../components/Layout';
import {
  Users,
  Store,
  Star,
  TrendingUp,
  TrendingDown,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

interface Stats {
  totalUsers: number;
  totalStores: number;
  totalRatings: number;
}

interface RecentUser {
  id: string;
  name: string;
  email: string;
  role: string;
  createdAt: string;
}

interface TopStore {
  id: string;
  name: string;
  address: string;
  rating: number | null;
}

const roleDistribution = [
  { name: 'Users', value: 0, color: '#22c55e' },
  { name: 'Owners', value: 0, color: '#c8ee44' },
  { name: 'Admins', value: 0, color: '#06b6d4' },
];

function StatCard({ icon, iconBg, label, value, change, positive }: {
  icon: React.ReactNode;
  iconBg: string;
  label: string;
  value: string;
  change: string;
  positive: boolean;
}) {
  return (
    <div className="bg-surface-card rounded-2xl p-4 sm:p-5 border border-border-subtle">
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-10 h-10 rounded-xl ${iconBg} flex items-center justify-center shrink-0`}>
          {icon}
        </div>
        <span className="text-text-secondary text-sm font-medium">{label}</span>
      </div>
      <div className="flex items-end gap-3">
        <span className="text-2xl font-bold text-text-primary">{value}</span>
        <span className={`text-xs font-medium flex items-center gap-0.5 ${positive ? 'text-positive' : 'text-negative'}`}>
          {positive ? <TrendingUp size={12} /> : <TrendingDown size={12} />}
          {change}
        </span>
      </div>
    </div>
  );
}

const CustomBarTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-card border border-border-subtle rounded-xl px-3 py-2 shadow-lg">
      <p className="text-text-muted text-xs">{label}</p>
      <p className="text-accent text-sm font-semibold">{payload[0].value} rating(s)</p>
    </div>
  );
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [recentUsers, setRecentUsers] = useState<RecentUser[]>([]);
  const [topStores, setTopStores] = useState<TopStore[]>([]);

  useEffect(() => {
    api.get('/admin/dashboard').then((r) => setStats(r.data));
    api.get('/admin/users', { params: { sortBy: 'name', order: 'asc' } }).then((r) => {
      setRecentUsers(r.data.slice(0, 5));
    });
    api.get('/admin/stores', { params: { sortBy: 'rating', order: 'desc' } }).then((r) => {
      setTopStores(r.data.slice(0, 5));
    });
  }, []);

  if (!stats) {
    return (
      <Layout>
        <div className="flex items-center justify-center h-64">
          <div className="w-8 h-8 border-2 border-accent border-t-transparent rounded-full animate-spin" />
        </div>
      </Layout>
    );
  }

  const roleCounts = recentUsers.reduce(
    (acc, u) => {
      if (u.role === 'USER') acc.users++;
      else if (u.role === 'STORE_OWNER') acc.owners++;
      else if (u.role === 'ADMIN') acc.admins++;
      return acc;
    },
    { users: 0, owners: 0, admins: 0 }
  );

  const pieData = [
    { name: 'Users', value: roleCounts.users || 1, color: '#22c55e' },
    { name: 'Owners', value: roleCounts.owners || 1, color: '#c8ee44' },
    { name: 'Admins', value: roleCounts.admins || 1, color: '#06b6d4' },
  ];

  const ratingDistribution = [
    { stars: '5★', count: 0 },
    { stars: '4★', count: 0 },
    { stars: '3★', count: 0 },
    { stars: '2★', count: 0 },
    { stars: '1★', count: 0 },
  ];

  return (
    <Layout>
      {/* Stat Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-5 mb-6">
        <StatCard
          icon={<Users size={18} className="text-white" />}
          iconBg="bg-blue-600"
          label="Total Users"
          value={stats.totalUsers.toLocaleString()}
          change="+0.02%"
          positive
        />
        <StatCard
          icon={<Store size={18} className="text-white" />}
          iconBg="bg-rose-500"
          label="Total Stores"
          value={stats.totalStores.toLocaleString()}
          change="+0.02%"
          positive
        />
        <StatCard
          icon={<Star size={18} className="text-white" />}
          iconBg="bg-emerald-500"
          label="Total Ratings"
          value={stats.totalRatings.toLocaleString()}
          change="+1.5%"
          positive
        />
        <StatCard
          icon={<Star size={18} className="text-white" />}
          iconBg="bg-sky-500"
          label="Avg Rating"
          value="4.2"
          change="+0.02%"
          positive
        />
      </div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 mb-6">
        {/* Rating Distribution - Bar Chart */}
        <div className="lg:col-span-3 bg-surface-card rounded-2xl p-4 sm:p-5 border border-border-subtle">
          <h3 className="text-text-primary font-semibold mb-6">Rating Distribution</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={ratingDistribution} barSize={32}>
              <CartesianGrid vertical={false} stroke="#2a2a3a" strokeDasharray="3 3" />
              <XAxis dataKey="stars" axisLine={false} tickLine={false} tick={{ fill: '#5a5a6e', fontSize: 12 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#5a5a6e', fontSize: 12 }} allowDecimals={false} />
              <Tooltip content={<CustomBarTooltip />} cursor={{ fill: 'rgba(200,238,68,0.05)' }} />
              <Bar dataKey="count" fill="#c8ee44" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* User Roles - Donut Chart */}
        <div className="lg:col-span-2 bg-surface-card rounded-2xl p-4 sm:p-5 border border-border-subtle">
          <h3 className="text-text-primary font-semibold mb-6">User Roles</h3>
          <div className="flex items-center gap-6">
            <div className="w-36 h-36 sm:w-40 sm:h-40 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={pieData}
                    innerRadius={40}
                    outerRadius={65}
                    paddingAngle={3}
                    dataKey="value"
                    strokeWidth={0}
                  >
                    {pieData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3 flex-1 min-w-0">
              {pieData.map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <span className="text-text-secondary text-sm truncate">{item.name}</span>
                  </div>
                  <span className="text-sm font-semibold shrink-0" style={{ color: item.color }}>{item.value}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Top Stores */}
      <div className="bg-surface-card rounded-2xl border border-border-subtle mb-6">
        <div className="px-4 sm:px-6 py-5">
          <h3 className="text-text-primary font-semibold">Top Rated Stores</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="border-t border-b border-border-subtle">
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Store</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider hidden sm:table-cell">Address</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Rating</th>
              </tr>
            </thead>
            <tbody>
              {topStores.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-6 py-8 text-center text-text-muted text-sm">No stores yet</td>
                </tr>
              ) : (
                topStores.map((store) => (
                  <tr key={store.id} className="border-b border-border-subtle last:border-b-0 hover:bg-surface-hover transition">
                    <td className="px-4 sm:px-6 py-4 text-sm text-text-primary font-medium">{store.name}</td>
                    <td className="px-4 sm:px-6 py-4 text-sm text-text-secondary hidden sm:table-cell">{store.address}</td>
                    <td className="px-4 sm:px-6 py-4 text-sm">
                      {store.rating != null ? (
                        <span className="flex items-center gap-1.5 text-accent font-semibold">
                          <Star size={14} className="fill-accent" /> {store.rating} / 5
                        </span>
                      ) : (
                        <span className="text-text-muted">No ratings</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Recent Users */}
      <div className="bg-surface-card rounded-2xl border border-border-subtle">
        <div className="px-4 sm:px-6 py-5">
          <h3 className="text-text-primary font-semibold">Recent Users</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="border-t border-b border-border-subtle">
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Name</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider hidden sm:table-cell">Email</th>
                <th className="px-4 sm:px-6 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Role</th>
              </tr>
            </thead>
            <tbody>
              {recentUsers.length === 0 ? (
                <tr>
                  <td colSpan={3} className="px-6 py-8 text-center text-text-muted text-sm">No users yet</td>
                </tr>
              ) : (
                recentUsers.map((user) => (
                  <tr key={user.id} className="border-b border-border-subtle last:border-b-0 hover:bg-surface-hover transition">
                    <td className="px-4 sm:px-6 py-4 text-sm text-text-primary font-medium">{user.name}</td>
                    <td className="px-4 sm:px-6 py-4 text-sm text-text-secondary hidden sm:table-cell">{user.email}</td>
                    <td className="px-4 sm:px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-lg text-xs font-semibold ${
                        user.role === 'ADMIN' ? 'bg-blue-500/15 text-blue-400'
                        : user.role === 'STORE_OWNER' ? 'bg-amber-500/15 text-amber-400'
                        : 'bg-emerald-500/15 text-emerald-400'
                      }`}>
                        {user.role.replace('_', ' ')}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
