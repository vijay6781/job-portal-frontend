'use client';
import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from './Navbar';
import { Sidebar } from './Sidebar';
import { useAuthStore } from '@/store/authStore';
import { authApi, getToken } from '@/lib/api';
import { Spinner } from '@/components/ui/Spinner';

export function AppShell({ children }: { children: React.ReactNode }) {
  const { user, setUser, setProfile, isLoading, setLoading } = useAuthStore();
  const router = useRouter();

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setLoading(false);
      router.replace('/auth/login');
      return;
    }
    authApi.me()
      .then(data => {
        setUser(data.user);
        setProfile(data.user);
        setLoading(false);
      })
      .catch(() => {
        setLoading(false);
        router.replace('/auth/login');
      });
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner />
      </div>
    );
  }

  if (!user) return null;

  return (
    <div className="relative z-[1] min-h-screen flex flex-col">
      <Navbar />
      <div className="flex flex-1">
        <Sidebar />
        <main className="flex-1 p-8 overflow-y-auto min-w-0">
          {children}
        </main>
      </div>
    </div>
  );
}
