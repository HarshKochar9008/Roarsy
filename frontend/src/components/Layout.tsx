import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  Users,
  Store,
  Settings,
  LogOut,
  ChevronDown,
  KeyRound,
  Menu,
  X,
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
  const [sidebarOpen, setSidebarOpen] = useState(false);

  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="flex h-screen bg-surface overflow-hidden">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/60 backdrop-blur-sm z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 w-[220px] bg-surface flex flex-col border-r border-border-subtle transition-transform duration-300 lg:static lg:translate-x-0 ${
          sidebarOpen ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="px-6 py-6 flex items-center justify-between">
          <Link to={nav[0].path} className="flex items-center gap-2">
            <img src="/icon.png" alt="Roarsy" className="w-8 h-8 rounded-lg" />
            <span className="text-text-primary font-bold text-lg tracking-tight">Roarsy</span>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-text-muted hover:text-text-primary transition p-1"
          >
            <X size={20} />
          </button>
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
        <header className="h-14 sm:h-16 shrink-0 flex items-center justify-between px-4 sm:px-8 border-b border-border-subtle bg-surface gap-3">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-text-secondary hover:text-text-primary transition p-1.5 -ml-1.5"
            >
              <Menu size={22} />
            </button>
            <h1 className="text-lg sm:text-xl font-bold text-text-primary truncate">
              {getPageTitle(location.pathname)}
            </h1>
          </div>

          <div className="flex items-center gap-2 sm:gap-4">
            <Link
              to="/settings"
              className="w-9 h-9 rounded-xl bg-surface-card border border-border-subtle flex items-center justify-center text-text-secondary hover:text-text-primary transition hidden sm:flex"
            >
              <Settings size={16} />
            </Link>
            <NotificationPopup />
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-accent/20 flex items-center justify-center text-accent text-xs font-bold shrink-0">
                {user?.name?.charAt(0).toUpperCase()}
              </div>
              <div className="hidden md:block">
                <p className="text-xs font-medium text-text-primary leading-none">{user?.name}</p>
                <p className="text-[10px] text-text-muted mt-0.5 capitalize">{user?.role?.toLowerCase().replace('_', ' ')}</p>
              </div>
              <ChevronDown size={14} className="text-text-muted hidden md:block" />
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
}
