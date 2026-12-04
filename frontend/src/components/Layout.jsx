import React, { useState } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  UserPlus,
  ScanFace,
  Video,
  LogOut,
  Menu,
  X,
  ShieldCheck,
  Users,
  Sparkles,
  Sun,
  Moon,
} from 'lucide-react';
import { useAuth } from '@/context/AuthContext.jsx';
import { useTheme } from '@/context/ThemeContext.jsx';
import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const navGroups = [
  {
    title: 'Operations',
    items: [
      { path: '/', icon: LayoutDashboard, label: 'Command Dashboard' },
      { path: '/criminals', icon: Users, label: 'Criminal Directory' },
      { path: '/register-criminal', icon: UserPlus, label: 'Register Subject' },
    ],
  },
  {
    title: 'Forensics & AI',
    items: [
      { path: '/detect', icon: ScanFace, label: 'Image Recognition' },
      { path: '/surveillance', icon: Video, label: 'Live Surveillance' },
      { path: '/generate-sketch', icon: Sparkles, label: 'Forensic Sketch AI' },
    ],
  },
];

const pageTitles = {
  '/': 'Command Dashboard',
  '/criminals': 'Criminal Directory',
  '/register-criminal': 'Register Subject',
  '/detect': 'Facial Image Recognition',
  '/surveillance': 'Live Video Surveillance',
  '/generate-sketch': 'Forensic Sketch Generator',
};

const Layout = () => {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const location = useLocation();
  const navigate = useNavigate();
  const { userInfo, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const currentTitle =
    pageTitles[location.pathname] ||
    (location.pathname.startsWith('/profile/') ? 'Subject Dossier' : 'CrimeSight');

  const initials = (userInfo?.name || 'IN')
    .split(' ')
    .map((n) => n[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}

      <aside
        className={cn(
          'fixed inset-y-0 left-0 z-40 flex w-64 flex-col border-r bg-card transition-transform duration-200 ease-in-out lg:translate-x-0',
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full'
        )}
      >
        <div className="flex h-16 items-center justify-between border-b px-5">
          <Link to="/" className="flex items-center gap-2.5" onClick={() => setIsSidebarOpen(false)}>
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary text-primary-foreground shadow-sm">
              <ShieldCheck className="h-5 w-5" />
            </div>
            <div>
              <span className="block text-base font-bold tracking-tight">CrimeSight</span>
              <span className="block text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
                Intelligence Unit
              </span>
            </div>
          </Link>
          <Button
            variant="ghost"
            size="icon"
            className="lg:hidden"
            onClick={() => setIsSidebarOpen(false)}
          >
            <X className="h-4 w-4" />
          </Button>
        </div>

        <nav className="flex-1 space-y-6 overflow-y-auto px-3 py-5">
          {navGroups.map((group) => (
            <div key={group.title} className="space-y-1.5">
              <p className="px-3 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
                {group.title}
              </p>
              {group.items.map((item) => {
                const Icon = item.icon;
                const active = location.pathname === item.path;
                return (
                  <Link
                    key={item.path}
                    to={item.path}
                    onClick={() => setIsSidebarOpen(false)}
                    className={cn(
                      'flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors',
                      active
                        ? 'bg-primary text-primary-foreground shadow-sm'
                        : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
                    )}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{item.label}</span>
                  </Link>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="border-t p-4 space-y-3">
          <div className="flex items-center gap-3 rounded-lg border bg-background/60 p-2.5">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/15 text-xs font-bold text-primary">
              {initials}
            </div>
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-medium">{userInfo?.name || 'Investigator'}</p>
              <p className="truncate text-xs text-muted-foreground">
                {userInfo?.badgeNumber || userInfo?.role || 'INVESTIGATOR'}
              </p>
            </div>
          </div>

          <Button
            variant="outline"
            className="w-full justify-start text-muted-foreground hover:text-destructive"
            onClick={handleLogout}
          >
            <LogOut className="mr-2 h-4 w-4" />
            Sign Out
          </Button>
        </div>
      </aside>

      <div className="flex flex-1 flex-col lg:pl-64">
        <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b bg-background/85 px-4 backdrop-blur-md md:px-8">
          <div className="flex items-center gap-3">
            <Button
              variant="outline"
              size="icon"
              className="lg:hidden"
              onClick={() => setIsSidebarOpen(true)}
            >
              <Menu className="h-4 w-4" />
            </Button>
            <div>
              <h2 className="text-base font-semibold tracking-tight md:text-lg">{currentTitle}</h2>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Button
              variant="outline"
              size="icon"
              onClick={toggleTheme}
              title={`Switch to ${theme === 'dark' ? 'light' : 'dark'} theme`}
            >
              {theme === 'dark' ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </Button>
          </div>
        </header>

        <main className="flex-1 p-4 md:p-8">
          <div className="mx-auto max-w-7xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default Layout;
