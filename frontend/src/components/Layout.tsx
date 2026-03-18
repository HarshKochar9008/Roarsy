import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  Store,
  Settings,
  LogOut,
  Search,
  ChevronDown,
  KeyRound,
} from 'lucide-react';
import type { ReactNode } from 'react';
import NotificationPopup from './NotificationPopup';

interface NavItem {
  label: string;
  path: string;
  icon: ReactNode;
}

const adminNav: NavItem[] = [
  { label: 'Dashboard', path: '/admin', icon: <LayoutDashboard size={20} /> },
  { label: 'Users', path: '/admin/users', icon: <Users size={20} /> },
  { label: 'Stores', path: '/admin/stores', icon: <Store size={20} /> },
  { label: 'Password', path: '/change-password', icon: <KeyRound size={20} /> },
  { label: 'Settings', path: '/settings', icon: <Settings size={20} /> },
];

const ownerNav: NavItem[] = [
  { label: 'Dashboard', path: '/owner', icon: <LayoutDashboard size={20} /> },
  { label: 'Password', path: '/change-password', icon: <KeyRound size={20} /> },
  { label: 'Settings', path: '/settings', icon: <Settings size={20} /> },
];

const userNav: NavItem[] = [
  { label: 'Stores', path: '/stores', icon: <Store size={20} /> },
  { label: 'Password', path: '/change-password', icon: <KeyRound size={20} /> },
  { label: 'Settings', path: '/settings', icon: <Settings size={20} /> },
];

function getNav(role?: string) {
  if (role === 'ADMIN') return adminNav;
  if (role === 'STORE_OWNER') return ownerNav;
  return userNav;
}

function getPageTitle(pathname: string) {
  if (pathname === '/admin') return 'Dashboard';
  if (pathname === '/admin/users') return 'Users';
  if (pathname === '/admin/stores') return 'Stores';
  if (pathname === '/owner') return 'Dashboard';
  if (pathname === '/stores') return 'Stores';
  if (pathname === '/change-password') return 'Change Password';
  if (pathname === '/settings') return 'Settings';
  return 'Roarsy';
}

export default function Layout({ children }: { children: ReactNode }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const nav = getNav(user?.role);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-surface overflow-hidden">
      {/* Sidebar */}
      <aside className="w-[220px] shrink-0 bg-surface flex flex-col border-r border-border-subtle">
        <div className="px-6 py-6">
          <Link to={nav[0].path} className="flex items-center gap-2">
            <img src="/icon.png" alt="Roarsy" className="w-8 h-8 rounded-lg" />
            <span className="text-text-primary font-bold text-lg tracking-tight">Roarsy</span>
          </Link>
        </div>

        <nav className="flex-1 px-3 space-y-1">
          {nav.map((item) => {
            const isActive = location.pathname === item.path;
            return (
              <Link
                key={item.path}
                to={item.path}
                className={`flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-accent text-surface'
                    : 'text-text-secondary hover:text-text-primary hover:bg-surface-hover'
                }`}
              >
                {item.icon}
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="px-3 pb-6">
          <button
            onClick={handleLogout}
            className="flex items-center gap-3 px-4 py-2.5 rounded-xl text-sm font-medium text-text-secondary hover:text-negative hover:bg-surface-hover transition-colors w-full"
          >
            <LogOut size={20} />
            Logout
          </button>
        </div>
      </aside>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top bar */}
        <header className="h-16 shrink-0 flex items-center justify-between px-8 border-b border-border-subtle bg-surface">
          <h1 className="text-xl font-bold text-text-primary">
            {getPageTitle(location.pathname)}
          </h1>

          <div className="flex items-center gap-4">
            <div className="relative">
              <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-text-muted" />
              <input
                type="text"
                placeholder="Search.."
                className="bg-surface-card border border-border-subtle rounded-xl pl-9 pr-4 py-2 text-sm text-text-primary placeholder:text-text-muted focus:outline-none focus:border-accent/50 w-56 transition"
              />
            </div>
            <Link
              to="/settings"
              className="w-9 h-9 rounded-xl bg-surface-card border border-border-subtle flex items-center justify-center text-text-secondary hover:text-text-primary transition"
            >
              <Settings size={16} />
            </Link>
            <NotificationPopup />
            <div className="flex items-center gap-2 ml-2">
              <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent text-xs font-bold">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="hidden lg:block">
                <p className="text-xs font-medium text-text-primary leading-none">{user?.name}</p>
                <p className="text-[10px] text-text-muted mt-0.5 capitalize">{user?.role?.toLowerCase().replace('_', ' ')}</p>
              </div>
              <ChevronDown size={14} className="text-text-muted" />
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
