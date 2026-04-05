'use client';
import { usePathname, useRouter } from 'next/navigation';
import { LayoutDashboard, Target, Search, Bookmark, User, LogOut, Zap } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

const NAV_ITEMS = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/jobs',      icon: Target,          label: 'Matched Jobs', badge: '509' },
  { href: '/search',    icon: Search,           label: 'Search' },
  { href: '/saved',     icon: Bookmark,         label: 'Saved' },
  { href: '/profile',   icon: User,             label: 'Profile' },
];

export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, profile, logout } = useAuthStore();

  function handleLogout() {
    logout();
    router.push('/auth/login');
  }

  return (
    <aside
      className="sticky top-16 h-[calc(100vh-64px)] w-64 flex flex-col border-r overflow-y-auto shrink-0"
      style={{ background: 'var(--surface)', borderColor: 'var(--border)' }}
    >
      {/* Profile summary */}
      <div className="p-4 border-b" style={{ borderColor: 'var(--border)' }}>
        <div className="flex items-center gap-3 p-3 rounded-xl" style={{ background: 'var(--surface-2)' }}>
          <div
            className="w-9 h-9 rounded-full flex items-center justify-center font-display font-bold text-sm text-white shrink-0"
            style={{ background: 'linear-gradient(135deg, #6c63ff, #ff6584)' }}
          >
            {user?.name?.slice(0, 2).toUpperCase()}
          </div>
          <div className="min-w-0">
            <p className="text-sm font-medium text-txt truncate">{user?.name}</p>
            <p className="text-xs text-faint truncate">
              {profile?.experience_years ? `${profile.experience_years} yrs exp` : 'Update profile'}
            </p>
          </div>
        </div>
      </div>

      {/* Nav */}
      <nav className="flex-1 p-3 flex flex-col gap-1">
        <p className="section-title px-3 pt-3 pb-2">Menu</p>
        {NAV_ITEMS.map(({ href, icon: Icon, label, badge }) => {
          const active = pathname === href;
          return (
            <button
              key={href}
              onClick={() => router.push(href)}
              className={`sidebar-item w-full text-left ${active ? 'active' : ''}`}
            >
              <Icon size={16} className="shrink-0" />
              <span className="flex-1">{label}</span>
              {badge && !active && (
                <span
                  className="text-xs font-semibold px-1.5 py-0.5 rounded-full font-mono"
                  style={{ background: 'var(--accent)', color: '#fff' }}
                >
                  {badge}
                </span>
              )}
            </button>
          );
        })}

        <div className="my-2 border-t" style={{ borderColor: 'var(--border)' }} />

        <p className="section-title px-3 pb-2">System</p>
        <button className="sidebar-item w-full text-left" onClick={handleLogout}>
          <LogOut size={16} className="shrink-0" />
          Sign out
        </button>
      </nav>

      {/* Skills count */}
      {profile?.skills?.length > 0 && (
        <div className="p-4 border-t" style={{ borderColor: 'var(--border)' }}>
          <div
            className="flex items-center gap-2 p-3 rounded-xl text-xs"
            style={{ background: 'rgba(108,99,255,0.08)', border: '1px solid rgba(108,99,255,0.15)' }}
          >
            <Zap size={13} style={{ color: 'var(--accent)' }} />
            <span className="text-muted">
              <span className="font-semibold text-txt">{profile.skills.length} skills</span> tracked
            </span>
          </div>
        </div>
      )}
    </aside>
  );
}
