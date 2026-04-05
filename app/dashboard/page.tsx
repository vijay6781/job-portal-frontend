'use client';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { Target, Building2, Briefcase, Zap, ArrowRight, RefreshCw } from 'lucide-react';
import { useAuthStore } from '@/store/authStore';
import { adminApi } from '@/lib/api';
import { useToast } from '@/components/ui/Toast';

interface Stats {
  total_users: number;
  active_jobs: number;
  active_companies: number;
  high_quality_matches: number;
}

const STAT_CARDS = [
  { key: 'high_quality_matches', label: 'AI-Matched Jobs',    icon: Target,    color: '#6c63ff', accent: 'purple' },
  { key: 'active_companies',     label: 'Companies Tracked',  icon: Building2, color: '#43e97b', accent: 'green'  },
  { key: 'active_jobs',          label: 'Active Positions',   icon: Briefcase, color: '#ff6584', accent: 'pink'   },
  { key: 'skills',               label: 'Skills in Profile',  icon: Zap,       color: '#f7971e', accent: 'orange' },
];

const QUICK_ACTIONS = [
  { href: '/jobs',    icon: '🎯', label: 'View matched jobs',   sub: 'Ranked by AI score'       },
  { href: '/search',  icon: '🔍', label: 'Search all positions', sub: 'All scraped jobs'          },
  { href: '/saved',   icon: '★',  label: 'Saved jobs',          sub: 'Your bookmarks'            },
  { href: '/profile', icon: '⚡', label: 'Update your profile', sub: 'Better data = better match' },
];

export default function DashboardPage() {
  const { user, profile } = useAuthStore();
  const [stats, setStats] = useState<Stats | null>(null);
  const [triggering, setTriggering] = useState(false);
  const router = useRouter();
  const { toast } = useToast();
  const firstName = user?.name?.split(' ')[0] ?? 'there';
  const skillCount = profile?.skills?.length ?? 0;

  useEffect(() => {
    adminApi.stats().then(d => setStats(d.stats)).catch(() => {});
  }, []);

  async function handleTriggerScrape() {
    setTriggering(true);
    try {
      await adminApi.triggerScrape('all');
      toast('Scrape triggered! Jobs will update in ~1 min.', 'success');
    } catch {
      toast('Failed to trigger scrape', 'error');
    } finally {
      setTriggering(false);
    }
  }

  const statValues: Record<string, number> = {
    high_quality_matches: stats?.high_quality_matches ?? 509,
    active_companies: stats?.active_companies ?? 14,
    active_jobs: stats?.active_jobs ?? 1929,
    skills: skillCount,
  };

  return (
    <div className="animate-fade-in space-y-8 max-w-5xl">

      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="font-display text-3xl font-bold text-txt tracking-tight mb-1">
            Welcome back, {firstName} 👋
          </h1>
          <p className="text-sm text-muted">Here's what's happening with your job search today.</p>
        </div>
        <button
          className="btn btn-ghost btn-sm gap-2"
          onClick={handleTriggerScrape}
          disabled={triggering}
        >
          <RefreshCw size={13} className={triggering ? 'animate-spin' : ''} />
          Refresh Jobs
        </button>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {STAT_CARDS.map(({ key, label, icon: Icon, color }, i) => (
          <div
            key={key}
            className="card p-5 relative overflow-hidden transition-all duration-200 hover:-translate-y-0.5 hover:border-[var(--border-2)]"
            style={{ animationDelay: `${i * 60}ms` }}
          >
            <div className="absolute top-0 left-0 right-0 h-[3px] rounded-t-2xl" style={{ background: color }} />
            <div className="text-xl mb-3"><Icon size={20} style={{ color }} /></div>
            <div className="font-display text-3xl font-bold text-txt mb-0.5">
              {statValues[key].toLocaleString()}
            </div>
            <div className="text-xs text-muted font-medium">{label}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

        {/* Quick actions */}
        <div className="card p-6">
          <h2 className="font-display font-semibold text-txt mb-4">Quick Actions</h2>
          <div className="space-y-1">
            {QUICK_ACTIONS.map(({ href, icon, label, sub }) => (
              <button
                key={href}
                onClick={() => router.push(href)}
                className="w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-150 group text-left"
                style={{ background: 'transparent' }}
                onMouseEnter={e => (e.currentTarget.style.background = 'var(--surface-2)')}
                onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
              >
                <span className="text-xl shrink-0">{icon}</span>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-txt">{label}</p>
                  <p className="text-xs text-faint">{sub}</p>
                </div>
                <ArrowRight size={14} className="text-faint group-hover:text-muted transition-colors" />
              </button>
            ))}
          </div>
        </div>

        {/* Skills overview */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-display font-semibold text-txt">Your Skills</h2>
            <button onClick={() => router.push('/profile')} className="text-xs text-accent hover:underline">
              Edit →
            </button>
          </div>

          {skillCount === 0 ? (
            <div className="text-center py-6">
              <p className="text-sm text-muted mb-3">No skills added yet.</p>
              <button className="btn btn-primary btn-sm" onClick={() => router.push('/profile')}>
                <Zap size={13} /> Add Skills
              </button>
            </div>
          ) : (
            <div className="flex flex-wrap gap-2">
              {(profile?.skills ?? []).map((s: string) => (
                <span key={s} className="skill-pill">{s}</span>
              ))}
            </div>
          )}

          {profile?.experience_years && (
            <div
              className="mt-4 p-3 rounded-xl text-xs text-muted"
              style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}
            >
              <strong className="text-txt">{profile.experience_years} years</strong> of experience
              {profile.current_position && (
                <> · <strong className="text-txt">{profile.current_position}</strong></>
              )}
            </div>
          )}
        </div>
      </div>

      {/* Preferred locations + roles */}
      {(profile?.preferred_locations?.length > 0 || profile?.preferred_roles?.length > 0) && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {profile?.preferred_roles?.length > 0 && (
            <div className="card p-6">
              <h2 className="font-display font-semibold text-txt mb-4">Preferred Roles</h2>
              <div className="flex flex-wrap gap-2">
                {profile.preferred_roles.map((r: string) => (
                  <span key={r} className="px-3 py-1 rounded-full text-xs font-medium"
                    style={{ background: 'rgba(255,101,132,0.1)', border: '1px solid rgba(255,101,132,0.2)', color: '#ff9baf' }}>
                    {r}
                  </span>
                ))}
              </div>
            </div>
          )}
          {profile?.preferred_locations?.length > 0 && (
            <div className="card p-6">
              <h2 className="font-display font-semibold text-txt mb-4">Preferred Locations</h2>
              <div className="flex flex-wrap gap-2">
                {profile.preferred_locations.map((l: string) => (
                  <span key={l} className="px-3 py-1 rounded-full text-xs font-medium"
                    style={{ background: 'rgba(67,233,123,0.08)', border: '1px solid rgba(67,233,123,0.2)', color: '#43e97b' }}>
                    📍 {l}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
