import { useState } from 'react';
import { Link, NavLink, Outlet, useLocation, useNavigate } from 'react-router-dom';
import {
  BarChart3,
  BookOpen,
  FileText,
  History,
  LayoutDashboard,
  LogOut,
  Menu,
  ScanLine,
  Settings,
  X,
} from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { BrandMark } from './BrandMark';

const SIDEBAR_ITEMS = [
  { to: '/app/dashboard', label: 'Overview', icon: LayoutDashboard },
  { to: '/app/detect', label: 'New Detection', icon: ScanLine },
  { to: '/app/history', label: 'Detection History', icon: History },
  { to: '/diseases', label: 'Disease Library', icon: BookOpen },
  { to: '/app/analytics', label: 'Analytics', icon: BarChart3 },
  { to: '/app/reports', label: 'Reports', icon: FileText },
  { to: '/app/settings', label: 'Settings', icon: Settings },
];

const ROUTE_TITLES: Record<string, string> = {
  '/app/dashboard': 'Overview',
  '/app/detect': 'New Detection',
  '/app/history': 'Detection History',
  '/app/analytics': 'Analytics',
  '/app/reports': 'Reports',
  '/app/settings': 'Settings',
};

export function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [drawerOpen, setDrawerOpen] = useState(false);

  const pageTitle = location.pathname.startsWith('/app/history/')
    ? 'Assessment Report'
    : ROUTE_TITLES[location.pathname] || 'Workspace';

  const handleLogout = async () => {
    await logout();
    navigate('/');
  };

  const renderSidebarContent = () => (
    <div className="flex flex-col h-full">
      <div className="h-16 px-5 flex items-center justify-between border-b border-[#DCE2DA]">
        <Link to="/" onClick={() => setDrawerOpen(false)} className="whitespace-nowrap shrink-0">
          <BrandMark />
        </Link>
        <button
          type="button"
          onClick={() => setDrawerOpen(false)}
          aria-label="Close sidebar"
          className="lg:hidden p-1.5 text-[#526056] hover:text-[#103A2B] rounded-md"
        >
          <X size={18} />
        </button>
      </div>

      <div className="px-3 pt-4 pb-2">
        <Link
          to="/app/detect"
          onClick={() => setDrawerOpen(false)}
          className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 text-sm font-medium text-white bg-[#174B35] hover:bg-[#103A2B] rounded-md transition-colors duration-150 whitespace-nowrap"
        >
          <ScanLine size={16} />
          Analyse a Leaf
        </Link>
      </div>

      <nav className="flex-1 px-3 py-3 space-y-0.5 overflow-y-auto">
        {SIDEBAR_ITEMS.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            onClick={() => setDrawerOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-3 py-2.5 text-sm font-medium rounded-md transition-colors duration-150 whitespace-nowrap ${
                isActive
                  ? 'bg-[#EAF0E8] text-[#103A2B]'
                  : 'text-[#526056] hover:bg-[#F1F4EE] hover:text-[#103A2B]'
              }`
            }
          >
            <Icon size={17} strokeWidth={1.75} className="shrink-0" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="border-t border-[#DCE2DA] p-4 space-y-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-[#202A24] truncate">{user?.name}</p>
          <p className="text-xs text-[#758078] truncate">{user?.email}</p>
        </div>
        <button
          type="button"
          onClick={handleLogout}
          className="w-full flex items-center gap-2.5 px-3 py-2 text-sm font-medium text-[#526056] hover:text-[#A84338] hover:bg-[#FBF3F2] rounded-md transition-colors"
        >
          <LogOut size={16} />
          <span>Logout</span>
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F7F8F5] flex">
      {/* Desktop persistent sidebar */}
      <aside className="hidden lg:flex lg:flex-col lg:w-62 lg:fixed lg:inset-y-0 lg:left-0 bg-white border-r border-[#DCE2DA] z-30">
        {renderSidebarContent()}
      </aside>

      {/* Mobile slide-over drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-[#103A2B]/30 backdrop-blur-[1px]"
            onClick={() => setDrawerOpen(false)}
          />
          <aside className="relative w-72 max-w-[85vw] bg-white h-full border-r border-[#DCE2DA] z-10 flex flex-col">
            {renderSidebarContent()}
          </aside>
        </div>
      )}

      {/* Main viewport */}
      <div className="flex-1 flex flex-col min-w-0 lg:pl-62">
        <header className="sticky top-0 z-20 h-16 bg-white/95 backdrop-blur-sm border-b border-[#DCE2DA] px-4 sm:px-8 flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={() => setDrawerOpen(true)}
              aria-label="Open navigation sidebar"
              className="lg:hidden p-2 -ml-2 text-[#202A24] hover:text-[#174B35] rounded-md min-h-[44px] min-w-[44px] flex items-center justify-center"
            >
              <Menu size={20} />
            </button>
            <div className="flex items-center gap-2 text-sm min-w-0">
              <span className="hidden sm:inline text-[#758078] whitespace-nowrap">Workspace</span>
              <span className="hidden sm:inline text-[#C4CDC2]" aria-hidden="true">
                /
              </span>
              <h1 className="font-display text-base font-semibold text-[#202A24] truncate">
                {pageTitle}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-4 shrink-0">
            <Link
              to="/diseases"
              className="hidden sm:inline-block text-sm font-medium text-[#526056] hover:text-[#103A2B] whitespace-nowrap shrink-0"
            >
              Disease Library
            </Link>
            {location.pathname !== '/app/detect' && (
              <Link
                to="/app/detect"
                className="px-3.5 py-2 text-sm font-medium text-white bg-[#174B35] hover:bg-[#103A2B] rounded-md transition-colors whitespace-nowrap shrink-0"
              >
                New Detection
              </Link>
            )}
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
