import { useState, useEffect } from 'react';
import api from '../../api/client';
import Layout from '../../components/Layout';
import {
  Users,
  Store,
  Star,
  Eye,
  TrendingUp,
  TrendingDown,
  MoreHorizontal,
} from 'lucide-react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from 'recharts';

interface Stats {
  totalUsers: number;
  totalStores: number;
  totalRatings: number;
}

const expensesData = [
  { day: 'Mon', amount: 180000 },
  { day: 'Tue', amount: 250000 },
  { day: 'Wed', amount: 150000 },
  { day: 'Thu', amount: 280000 },
  { day: 'Fri', amount: 200000 },
  { day: 'Sat', amount: 300000 },
  { day: 'Sun', amount: 120000 },
];

const revenueData = [
  { month: 'Jan', revenue: 350000 },
  { month: 'Feb', revenue: 280000 },
  { month: 'Mar', revenue: 420000 },
  { month: 'Apr', revenue: 380000 },
  { month: 'May', revenue: 450000 },
  { month: 'Jun', revenue: 520000 },
  { month: 'Jul', revenue: 600000 },
  { month: 'Aug', revenue: 480000 },
  { month: 'Sep', revenue: 550000 },
  { month: 'Oct', revenue: 420000 },
  { month: 'Nov', revenue: 380000 },
  { month: 'Dec', revenue: 500000 },
];

const trafficData = [
  { name: 'Organic', value: 66, color: '#c8ee44' },
  { name: 'Referral', value: 32, color: '#06b6d4' },
  { name: 'Direct', value: 12, color: '#a855f7' },
  { name: 'Social', value: 12, color: '#f43f5e' },
];

const recentOrders = [
  { product: 'iPhone 14 Pro Max', id: '#696589', customer: 'Snehal Patel', price: '$1000', method: 'Maksipara', status: 'Delivery' },
  { product: 'MacBook Pro 16"', id: '#696590', customer: 'Aarav Shah', price: '$2499', method: 'Visa Card', status: 'Pending' },
  { product: 'AirPods Pro', id: '#696591', customer: 'Priya Desai', price: '$249', method: 'Mastercard', status: 'Delivery' },
  { product: 'iPad Air M2', id: '#696592', customer: 'Rohan Mehta', price: '$799', method: 'PayPal', status: 'Cancelled' },
  { product: 'Apple Watch Ultra', id: '#696593', customer: 'Ananya Gupta', price: '$899', method: 'Stripe', status: 'Delivery' },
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
    <div className="bg-surface-card rounded-2xl p-5 border border-border-subtle">
      <div className="flex items-center gap-3 mb-3">
        <div className={`w-10 h-10 rounded-xl ${iconBg} flex items-center justify-center`}>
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

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    Delivery: 'bg-positive/15 text-positive',
    Pending: 'bg-amber-500/15 text-amber-400',
    Cancelled: 'bg-negative/15 text-negative',
  };
  return (
    <span className={`px-3 py-1 rounded-lg text-xs font-semibold ${styles[status] ?? 'bg-surface-hover text-text-secondary'}`}>
      {status}
    </span>
  );
}

const CustomBarTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-card border border-border-subtle rounded-xl px-3 py-2 shadow-lg">
      <p className="text-text-muted text-xs">{label}</p>
      <p className="text-text-primary text-sm font-semibold">${(payload[0].value / 1000).toFixed(0)}k</p>
    </div>
  );
};

const CustomLineTooltip = ({ active, payload, label }: any) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-surface-card border border-border-subtle rounded-xl px-3 py-2 shadow-lg">
      <p className="text-text-muted text-xs">{label}</p>
      <p className="text-accent text-sm font-semibold">${payload[0].value.toLocaleString()}</p>
    </div>
  );
};

export default function AdminDashboard() {
  const [stats, setStats] = useState<Stats | null>(null);

  useEffect(() => {
    api.get('/admin/dashboard').then((r) => setStats(r.data));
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

  return (
    <Layout>
      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 mb-6">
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
          icon={<Eye size={18} className="text-white" />}
          iconBg="bg-emerald-500"
          label="Total Ratings"
          value={stats.totalRatings.toLocaleString()}
          change="-0.02%"
          positive={false}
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

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5 mb-6">
        {/* Expenses Activity - Bar Chart */}
        <div className="lg:col-span-3 bg-surface-card rounded-2xl p-5 border border-border-subtle">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-text-primary font-semibold">Expenses Activity</h3>
            <button className="text-xs text-text-secondary bg-surface-hover px-3 py-1.5 rounded-lg border border-border-subtle hover:text-text-primary transition">
              Week
            </button>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={expensesData} barSize={24}>
              <CartesianGrid vertical={false} stroke="#2a2a3a" strokeDasharray="3 3" />
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#5a5a6e', fontSize: 12 }} />
              <YAxis axisLine={false} tickLine={false} tick={{ fill: '#5a5a6e', fontSize: 12 }} tickFormatter={(v) => `$${v / 1000}k`} />
              <Tooltip content={<CustomBarTooltip />} cursor={{ fill: 'rgba(200,238,68,0.05)' }} />
              <Bar dataKey="amount" fill="#c8ee44" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Traffic Channel - Donut Chart */}
        <div className="lg:col-span-2 bg-surface-card rounded-2xl p-5 border border-border-subtle">
          <h3 className="text-text-primary font-semibold mb-6">Traffic Channel</h3>
          <div className="flex items-center gap-6">
            <div className="w-40 h-40">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={trafficData}
                    innerRadius={45}
                    outerRadius={72}
                    paddingAngle={3}
                    dataKey="value"
                    strokeWidth={0}
                  >
                    {trafficData.map((entry, index) => (
                      <Cell key={index} fill={entry.color} />
                    ))}
                  </Pie>
                </PieChart>
              </ResponsiveContainer>
            </div>
            <div className="space-y-3 flex-1">
              {trafficData.map((item) => (
                <div key={item.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-text-secondary text-sm">{item.name}</span>
                  </div>
                  <span className="text-sm font-semibold" style={{ color: item.color }}>{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Revenue Chart */}
      <div className="bg-surface-card rounded-2xl p-5 border border-border-subtle mb-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-text-primary font-semibold">Revenue</h3>
          <button className="text-xs text-text-secondary bg-surface-hover px-3 py-1.5 rounded-lg border border-border-subtle hover:text-text-primary transition">
            Monthly
          </button>
        </div>
        <ResponsiveContainer width="100%" height={240}>
          <LineChart data={revenueData}>
            <CartesianGrid vertical={false} stroke="#2a2a3a" strokeDasharray="3 3" />
            <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fill: '#5a5a6e', fontSize: 12 }} />
            <YAxis axisLine={false} tickLine={false} tick={{ fill: '#5a5a6e', fontSize: 12 }} tickFormatter={(v) => `${v / 1000}k`} />
            <Tooltip content={<CustomLineTooltip />} />
            <Line
              type="monotone"
              dataKey="revenue"
              stroke="#c8ee44"
              strokeWidth={2.5}
              dot={{ fill: '#c8ee44', r: 4, strokeWidth: 0 }}
              activeDot={{ fill: '#c8ee44', r: 6, strokeWidth: 2, stroke: '#0d0d14' }}
            />
          </LineChart>
        </ResponsiveContainer>
      </div>

      {/* Recent Orders */}
      <div className="bg-surface-card rounded-2xl border border-border-subtle">
        <div className="flex items-center justify-between px-6 py-5">
          <h3 className="text-text-primary font-semibold">Recent Order</h3>
          <button className="text-text-muted hover:text-text-secondary transition">
            <MoreHorizontal size={18} />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead>
              <tr className="border-t border-b border-border-subtle">
                <th className="px-6 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Product Name</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">ID Order</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Customer</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Price</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Payment Method</th>
                <th className="px-6 py-3 text-left text-xs font-semibold text-text-muted uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order) => (
                <tr key={order.id} className="border-b border-border-subtle last:border-b-0 hover:bg-surface-hover transition">
                  <td className="px-6 py-4 text-sm text-text-primary font-medium">{order.product}</td>
                  <td className="px-6 py-4 text-sm text-text-secondary">{order.id}</td>
                  <td className="px-6 py-4 text-sm text-text-secondary">{order.customer}</td>
                  <td className="px-6 py-4 text-sm text-text-primary font-medium">{order.price}</td>
                  <td className="px-6 py-4 text-sm text-text-secondary">{order.method}</td>
                  <td className="px-6 py-4"><StatusBadge status={order.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Layout>
  );
}
