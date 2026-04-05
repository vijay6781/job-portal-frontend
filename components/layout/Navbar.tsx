'use client';
import { useRouter } from 'next/navigation';
import { LogOut, Bell } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';

export function Navbar() {
  const { user, logout } = useAuthStore();
  const router = useRouter();

  function handleLogout() {
    logout();
    router.push('/auth/login');
  }

  const initials = user?.name?.split(' ').map((n: string) => n[0]).join('').slice(0, 2) || '?';

  return (
    <header
      className="sticky top-0 z-50 flex items-center justify-between px-6 h-16 border-b"
      style={{ background: 'rgba(10,10,15,0.85)', backdropFilter: 'blur(20px)', borderColor: 'var(--border)' }}
    >
      {/* Logo */}
      <div
        className="font-display font-extrabold text-xl tracking-tight text-gradient cursor-pointer flex items-center gap-1.5"
        onClick={() => router.push('/dashboard')}
      >
        Jobraker
        <span
          className="inline-block w-2 h-2 rounded-full bg-accent animate-pulse-slow"
          style={{ animationDuration: '2s' }}
        />
      </div>

      {/* Right */}
      <div className="flex items-center gap-3">
        <button className="icon-btn" title="Notifications">
          <Bell size={15} />
        </button>

        <div
          className="flex items-center gap-2.5 pl-1.5 pr-3 py-1 rounded-full cursor-pointer transition-all duration-200 border-visible"
          style={{ background: 'var(--surface-2)' }}
          onClick={handleLogout}
          title="Click to sign out"
        >
          <div
            className="w-7 h-7 rounded-full flex items-center justify-center font-display font-bold text-xs text-white shrink-0"
            style={{ background: 'linear-gradient(135deg, #6c63ff, #ff6584)' }}
          >
            {initials}
          </div>
          <span className="text-sm font-medium text-txt">{user?.name?.split(' ')[0]}</span>
          <LogOut size={13} className="text-faint" />
        </div>
      </div>
    </header>
  );
}
