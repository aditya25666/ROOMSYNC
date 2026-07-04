import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../hooks/AuthContext';
import {
  ArrowRightOnRectangleIcon,
  Bars3Icon,
  BellIcon,
  DocumentIcon,
  HomeIcon,
  MoonIcon,
  PlusIcon,
  SunIcon,
  UserCircleIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { useNotifications } from '../hooks/useNotifications';
import { useState } from 'react';
import { useTheme } from '../hooks/ThemeContext';

const RoomSyncLogo = () => (
  <div className="flex items-center gap-4">
    <div className="relative grid h-16 w-16 place-items-center rounded-3xl bg-gradient-to-br from-primary-600 via-sky-500 to-emerald-400 shadow-xl shadow-blue-200 transition-transform group-hover:scale-105">
      <div className="absolute inset-0 rounded-3xl ring-1 ring-white/30" />
      <svg
        viewBox="0 0 48 48"
        aria-hidden="true"
        className="h-11 w-11 text-white drop-shadow-sm"
      >
        <path
          d="M11 24.5 24 13l13 11.5"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="4"
        />
        <path
          d="M15.5 23.5V35a2 2 0 0 0 2 2h13a2 2 0 0 0 2-2V23.5"
          fill="none"
          stroke="currentColor"
          strokeLinejoin="round"
          strokeWidth="4"
        />
        <path
          d="M20 30h8"
          fill="none"
          stroke="currentColor"
          strokeLinecap="round"
          strokeWidth="4"
        />
        <circle cx="34" cy="16" r="3" fill="currentColor" />
      </svg>
    </div>
    <div className="hidden leading-none sm:block">
      <span className="block text-4xl font-black tracking-normal text-gray-950">
        Room<span className="text-primary-600">Sync</span>
      </span>
      <span className="mt-1 block text-xs font-semibold uppercase tracking-[0.22em] text-gray-400">
        Find. Match. Move.
      </span>
    </div>
  </div>
);

const Navbar = () => {
  const { user, logout } = useAuth();
  const { theme, setTheme } = useTheme();
  const location = useLocation();
  const { unreadCount = 0 } = useNotifications(!!user);
  const [menuOpen, setMenuOpen] = useState(false);

  const navItems = [
    { name: 'Home', path: '/', icon: HomeIcon },
    { name: 'Post Room', path: '/create-listing', icon: PlusIcon },
    { name: 'My Listings', path: '/my-listings', icon: DocumentIcon },
    { name: 'My Applications', path: '/my-applications', icon: UserCircleIcon },
    { name: 'Received Apps', path: '/owner-applications', icon: UserCircleIcon },
    { name: 'Notifications', path: '/notifications', icon: BellIcon, count: unreadCount },
    { name: 'Agreements', path: '/agreements', icon: DocumentIcon },
    { name: 'Upgrade', path: '/upgrade', icon: PlusIcon },
  ];

  const handleLogout = () => {
    setMenuOpen(false);
    logout();
  };

  return (
    <>
      <nav className="sticky top-0 z-50 border-b border-gray-200 bg-white/85 shadow-lg backdrop-blur-md transition-colors dark:border-gray-800 dark:bg-gray-950/85">
        <div className="relative flex min-h-24 w-full items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              className="inline-flex h-12 w-12 items-center justify-center rounded-2xl border border-gray-200 bg-white text-gray-700 shadow-sm transition hover:bg-gray-50 hover:text-primary-600 focus:outline-none focus:ring-2 focus:ring-primary-500 dark:border-gray-700 dark:bg-gray-900 dark:text-gray-100 dark:hover:bg-gray-800"
              aria-label="Open navigation menu"
            >
              <Bars3Icon className="h-7 w-7" />
            </button>
          </div>

          <Link
            to="/"
            className="group absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
            aria-label="RoomSync home"
          >
            <RoomSyncLogo />
          </Link>

          <div className="flex min-w-0 items-center justify-end">
            {user ? (
              <div className="flex min-w-0 items-center gap-2 rounded-2xl bg-white px-3 py-2 shadow-sm ring-1 ring-gray-100 dark:bg-gray-900 dark:ring-gray-800">
                <UserCircleIcon className="h-7 w-7 shrink-0 text-gray-500 dark:text-gray-300" />
                <div className="min-w-0 text-right">
                  <p className="max-w-[120px] truncate text-sm font-bold text-gray-900 sm:max-w-[180px] dark:text-gray-100">
                    {user.name}
                  </p>
                  {user.planBadge === 'pro' && (
                    <p className="text-xs font-bold text-gray-950 dark:text-white">Pro</p>
                  )}
                  {user.planBadge === 'special' && (
                    <p className="text-xs font-bold text-primary-700">Special</p>
                  )}
                </div>
              </div>
            ) : (
              <span className="hidden text-sm font-semibold text-gray-500 dark:text-gray-300 sm:inline">
                Guest
              </span>
            )}
          </div>
        </div>
      </nav>

      {menuOpen && (
        <div className="fixed inset-0 z-[60]">
          <button
            type="button"
            className="absolute inset-0 bg-gray-950/40 backdrop-blur-sm"
            aria-label="Close navigation menu"
            onClick={() => setMenuOpen(false)}
          />

          <aside className="relative flex h-full w-80 max-w-[86vw] flex-col bg-white shadow-2xl transition-colors dark:bg-gray-950">
            <div className="flex items-center justify-between border-b border-gray-100 px-5 py-5 dark:border-gray-800">
              <div>
                <p className="text-lg font-black text-gray-950 dark:text-gray-100">Menu</p>
                <p className="text-xs font-medium text-gray-500 dark:text-gray-400">RoomSync navigation</p>
              </div>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gray-100 text-gray-600 transition hover:bg-gray-200 dark:bg-gray-900 dark:text-gray-300 dark:hover:bg-gray-800"
                aria-label="Close navigation menu"
              >
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto px-4 py-4">
              <div className="mb-4 rounded-2xl border border-gray-100 bg-gray-50 p-2 dark:border-gray-800 dark:bg-gray-900">
                <p className="px-2 pb-2 text-xs font-bold uppercase tracking-wide text-gray-500 dark:text-gray-400">
                  Theme
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => setTheme('light')}
                    className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold transition ${
                      theme === 'light'
                        ? 'bg-white text-primary-700 shadow-sm ring-1 ring-primary-100'
                        : 'text-gray-500 hover:bg-white/70 dark:text-gray-300 dark:hover:bg-gray-800'
                    }`}
                  >
                    <SunIcon className="h-5 w-5" />
                    Light
                  </button>
                  <button
                    type="button"
                    onClick={() => setTheme('dark')}
                    className={`flex items-center justify-center gap-2 rounded-xl px-3 py-2 text-sm font-bold transition ${
                      theme === 'dark'
                        ? 'bg-gray-950 text-white shadow-sm ring-1 ring-gray-700'
                        : 'text-gray-500 hover:bg-white/70 dark:text-gray-300 dark:hover:bg-gray-800'
                    }`}
                  >
                    <MoonIcon className="h-5 w-5" />
                    Dark
                  </button>
                </div>
              </div>

              <div className="space-y-1">
                {navItems.map((item) => {
                  const Icon = item.icon;
                  const active = location.pathname === item.path;

                  return (
                    <Link
                      key={item.path}
                      to={item.path}
                      onClick={() => setMenuOpen(false)}
                      className={`flex items-center justify-between rounded-2xl px-4 py-3 text-sm font-semibold transition ${
                        active
                          ? 'bg-primary-50 text-primary-700 shadow-sm dark:bg-primary-600/20 dark:text-blue-200'
                          : 'text-gray-700 hover:bg-gray-50 hover:text-primary-600 dark:text-gray-200 dark:hover:bg-gray-900 dark:hover:text-blue-200'
                      }`}
                    >
                      <span className="flex items-center gap-3">
                        <Icon className="h-5 w-5" />
                        {item.name}
                      </span>
                      {item.count > 0 && (
                        <span className="rounded-full bg-red-500 px-2 py-0.5 text-xs font-bold text-white">
                          {item.count > 99 ? '99+' : item.count}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>

            <div className="border-t border-gray-100 p-4 dark:border-gray-800">
              {user ? (
                <button
                  type="button"
                  onClick={handleLogout}
                  className="flex w-full items-center justify-center gap-2 rounded-2xl bg-red-50 px-4 py-3 text-sm font-bold text-red-600 transition hover:bg-red-100"
                >
                  <ArrowRightOnRectangleIcon className="h-5 w-5" />
                  Logout
                </button>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <Link
                    to="/login"
                    onClick={() => setMenuOpen(false)}
                  className="rounded-2xl bg-gray-100 px-4 py-3 text-center text-sm font-bold text-gray-700 transition hover:bg-gray-200 dark:bg-gray-900 dark:text-gray-100 dark:hover:bg-gray-800"
                  >
                    Login
                  </Link>
                  <Link
                    to="/signup"
                    onClick={() => setMenuOpen(false)}
                    className="rounded-2xl bg-primary-600 px-4 py-3 text-center text-sm font-bold text-white transition hover:bg-primary-700"
                  >
                    Sign Up
                  </Link>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
};

export default Navbar;
