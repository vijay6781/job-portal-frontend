'use client';
import { useState, useEffect, useCallback } from 'react';
import { Search } from 'lucide-react';
import { jobsApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { useToast } from '@/components/ui/Toast';
import { JobCard } from '@/components/jobs/JobCard';
import { JobDetailPanel } from '@/components/jobs/JobDetailPanel';
import { PageLoader } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import type { Job } from '@/types';

const SCORE_FILTERS = [
  { label: 'All Matches', value: 0 },
  { label: '50+ Score',   value: 50 },
  { label: '65+ Score',   value: 65 },
  { label: '80+ Score',   value: 80 },
];

export default function JobsPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Job | null>(null);
  const [search, setSearch] = useState('');
  const [minScore, setMinScore] = useState(50);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const { profile } = useAuthStore();
  const { toast } = useToast();
  const userSkills: string[] = profile?.skills ?? [];

  const fetchJobs = useCallback(async (p: number, score: number) => {
    setLoading(true);
    try {
      const data = await jobsApi.getMatched(p, 15, score);
      setJobs(data.jobs ?? []);
      setTotalPages(data.pagination?.pages ?? 1);
      setTotal(data.pagination?.total ?? 0);
    } catch {
      toast('Failed to load jobs', 'error');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchJobs(page, minScore); }, [page, minScore]);

  function changeScore(s: number) { setMinScore(s); setPage(1); }

  const filtered = search
    ? jobs.filter(j =>
        j.title.toLowerCase().includes(search.toLowerCase()) ||
        j.company_name?.toLowerCase().includes(search.toLowerCase())
      )
    : jobs;

  async function handleSave(job: Job) {
    try {
      await jobsApi.save(job.id);
      const updated = { ...job, is_saved: !job.is_saved };
      setJobs(p => p.map(j => j.id === job.id ? updated : j));
      if (selected?.id === job.id) setSelected(updated);
      toast(job.is_saved ? 'Removed from saved' : 'Job saved!', 'success');
    } catch { toast('Failed', 'error'); }
  }

  async function handleApply(job: Job) {
    try {
      await jobsApi.apply(job.id);
      const updated = { ...job, is_applied: true };
      setJobs(p => p.map(j => j.id === job.id ? updated : j));
      if (selected?.id === job.id) setSelected(updated);
      toast('Marked as applied!', 'success');
    } catch { toast('Failed', 'error'); }
  }

  return (
    <div className="max-w-4xl">
      {/* Header */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold text-txt tracking-tight mb-1">Matched Jobs</h1>
          <p className="text-sm text-muted">
            {total > 0 ? `${total} AI-ranked opportunities` : 'AI-ranked opportunities based on your profile'}
          </p>
        </div>
      </div>

      {/* Search + filters */}
      <div className="flex flex-wrap items-center gap-3 mb-6">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-faint pointer-events-none" />
          <input
            className="input pl-9"
            placeholder="Filter by title or company..."
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
        </div>
        <div className="flex gap-2">
          {SCORE_FILTERS.map(f => (
            <button
              key={f.value}
              className={`chip ${minScore === f.value ? 'active' : ''}`}
              onClick={() => changeScore(f.value)}
            >
              {f.label}
            </button>
          ))}
        </div>
      </div>

      {/* Job list */}
      {loading ? (
        <PageLoader text="Loading matched jobs..." />
      ) : filtered.length === 0 ? (
        <EmptyState
          icon="🎯"
          title="No matches found"
          description="Try lowering the score filter or update your profile with more skills for better matches."
        />
      ) : (
        <>
          <div className="space-y-3">
            {filtered.map((job, i) => (
              <div key={job.id} className="animate-fade-in" style={{ animationDelay: `${Math.min(i * 40, 300)}ms` }}>
                <JobCard
                  job={job}
                  userSkills={userSkills}
                  onSelect={setSelected}
                  onSave={handleSave}
                  onApply={handleApply}
                />
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8 pt-6 border-t" style={{ borderColor: 'var(--border)' }}>
              <button
                className="icon-btn w-9 h-9"
                onClick={() => setPage(p => p - 1)}
                disabled={page === 1}
                style={{ opacity: page === 1 ? 0.4 : 1 }}
              >
                ‹
              </button>
              {Array.from({ length: Math.min(totalPages, 7) }, (_, i) => {
                const p = i + 1;
                return (
                  <button
                    key={p}
                    onClick={() => setPage(p)}
                    className="w-9 h-9 rounded-lg text-sm transition-all duration-150"
                    style={{
                      background: page === p ? 'var(--accent)' : 'var(--surface)',
                      border: `1px solid ${page === p ? 'var(--accent)' : 'var(--border)'}`,
                      color: page === p ? '#fff' : 'var(--txt-2)',
                    }}
                  >
                    {p}
                  </button>
                );
              })}
              <button
                className="icon-btn w-9 h-9"
                onClick={() => setPage(p => p + 1)}
                disabled={page === totalPages}
                style={{ opacity: page === totalPages ? 0.4 : 1 }}
              >
                ›
              </button>
            </div>
          )}
        </>
      )}

      <JobDetailPanel job={selected} onClose={() => setSelected(null)} onSave={handleSave} onApply={handleApply} />
    </div>
  );
}
