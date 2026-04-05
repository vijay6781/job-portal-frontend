'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Eye, EyeOff, Zap } from 'lucide-react';
import { authApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { ToastProvider, useToast } from '@/components/ui/Toast';

function LoginForm() {
  const [tab, setTab] = useState<'login' | 'register'>('login');
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [showPass, setShowPass] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const { login, setProfile } = useAuthStore();
  const router = useRouter();
  const { toast } = useToast();

  function update(key: string) {
    return (e: React.ChangeEvent<HTMLInputElement>) => setForm(p => ({ ...p, [key]: e.target.value }));
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(''); setLoading(true);
    try {
      let data;
      if (tab === 'login') {
        data = await authApi.login(form.email, form.password);
      } else {
        data = await authApi.register(form.name, form.email, form.password);
      }
      login(data.token, data.user);
      toast('Welcome back!', 'success');
      router.push('/dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  const features = [
    { icon: '🎯', text: 'AI matches jobs to your exact skill set' },
    { icon: '🏢', text: 'Pulls from Stripe, Anthropic, Dropbox & more' },
    { icon: '🔔', text: 'Daily digest of new matching roles' },
    { icon: '⚡', text: 'Real-time scoring with Claude AI' },
  ];

  return (
    <div className="w-full max-w-4xl grid grid-cols-1 md:grid-cols-2 gap-8 items-center">

      {/* Left: branding */}
      <div className="hidden md:block">
        <div className="flex items-center gap-2 mb-6">
          <span className="font-display font-extrabold text-3xl text-gradient">Jobraker</span>
          <span className="w-2 h-2 rounded-full bg-accent animate-pulse" />
        </div>
        <h1 className="font-display font-bold text-4xl text-txt leading-tight tracking-tight mb-4">
          Find jobs that<br />
          <span className="text-gradient">actually fit you.</span>
        </h1>
        <p className="text-muted text-sm leading-relaxed mb-8">
          Stop applying blindly. Our AI matches your skills and experience to real openings at top companies — automatically.
        </p>
        <div className="space-y-3">
          {features.map((f, i) => (
            <div key={i} className="flex items-center gap-3 text-sm text-muted">
              <span className="text-lg shrink-0">{f.icon}</span>
              <span>{f.text}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Right: form card */}
      <div
        className="relative rounded-2xl p-8 overflow-hidden"
        style={{ background: 'var(--surface)', border: '1px solid var(--border-2)' }}
      >
        {/* Top accent bar */}
        <div className="absolute top-0 left-0 right-0 h-[2px]"
          style={{ background: 'linear-gradient(90deg, var(--accent), var(--accent-2), var(--accent-3))' }} />

        {/* Tabs */}
        <div className="flex gap-0 p-1 rounded-xl mb-7" style={{ background: 'var(--surface-2)' }}>
          {(['login', 'register'] as const).map(t => (
            <button
              key={t}
              onClick={() => { setTab(t); setError(''); }}
              className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                tab === t ? 'text-txt shadow-md' : 'text-muted hover:text-txt'
              }`}
              style={tab === t ? { background: 'var(--surface-3)' } : {}}
            >
              {t === 'login' ? 'Sign in' : 'Create account'}
            </button>
          ))}
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {tab === 'register' && (
            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">Full name</label>
              <input className="input" placeholder="Vijay Kumar" value={form.name} onChange={update('name')} required />
            </div>
          )}
          <div>
            <label className="block text-xs font-medium text-muted mb-1.5">Email address</label>
            <input className="input" type="email" placeholder="you@example.com" value={form.email} onChange={update('email')} required />
          </div>
          <div>
            <label className="block text-xs font-medium text-muted mb-1.5">Password</label>
            <div className="relative">
              <input
                className="input pr-10"
                type={showPass ? 'text' : 'password'}
                placeholder="••••••••"
                value={form.password}
                onChange={update('password')}
                required minLength={8}
              />
              <button
                type="button"
                className="absolute right-3 top-1/2 -translate-y-1/2 text-faint hover:text-muted transition-colors"
                onClick={() => setShowPass(p => !p)}
              >
                {showPass ? <EyeOff size={15} /> : <Eye size={15} />}
              </button>
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 text-xs px-3 py-2.5 rounded-lg"
              style={{ background: 'rgba(255,101,132,0.08)', border: '1px solid rgba(255,101,132,0.2)', color: 'var(--accent-2)' }}>
              ✕ {error}
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="btn btn-primary w-full justify-center mt-2"
            style={{ marginTop: 8 }}
          >
            {loading ? (
              <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            ) : (
              <>
                <Zap size={15} />
                {tab === 'login' ? 'Sign in' : 'Create account'}
              </>
            )}
          </button>
        </form>

        <p className="text-center text-xs text-faint mt-6">
          {tab === 'login' ? "Don't have an account? " : 'Already have an account? '}
          <button className="text-accent hover:underline" onClick={() => setTab(tab === 'login' ? 'register' : 'login')}>
            {tab === 'login' ? 'Sign up' : 'Sign in'}
          </button>
        </p>
      </div>
    </div>
  );
}

export default function LoginPage() {
  return (
    <ToastProvider>
      <LoginForm />
    </ToastProvider>
  );
}
