'use client';
import { useState } from 'react';
import { Search, MapPin } from 'lucide-react';
import { jobsApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { useToast } from '@/components/ui/Toast';
import { JobCard } from '@/components/jobs/JobCard';
import { JobDetailPanel } from '@/components/jobs/JobDetailPanel';
import { PageLoader } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import type { Job } from '@/types';

const EMPLOYMENT_TYPES = ['full-time', 'part-time', 'contract', 'remote'];

export default function SearchPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(false);
  const [searched, setSearched] = useState(false);
  const [selected, setSelected] = useState<Job | null>(null);
  const [q, setQ] = useState('');
  const [location, setLocation] = useState('');
  const [empType, setEmpType] = useState('');
  const { profile } = useAuthStore();
  const { toast } = useToast();
  const userSkills: string[] = profile?.skills ?? [];

  async function handleSearch(e?: React.FormEvent) {
    e?.preventDefault();
    setLoading(true); setSearched(true);
    try {
      const data = await jobsApi.search(q, location, empType || undefined);
      setJobs(data.jobs ?? []);
    } catch { toast('Search failed', 'error'); }
    finally { setLoading(false); }
  }

  async function handleSave(job: Job) {
    try {
      await jobsApi.save(job.id);
      const updated = { ...job, is_saved: !job.is_saved };
      setJobs(p => p.map(j => j.id === job.id ? updated : j));
      if (selected?.id === job.id) setSelected(updated);
      toast(job.is_saved ? 'Removed' : 'Saved!', 'success');
    } catch { toast('Failed', 'error'); }
  }

  async function handleApply(job: Job) {
    try {
      await jobsApi.apply(job.id);
      const updated = { ...job, is_applied: true };
      setJobs(p => p.map(j => j.id === job.id ? updated : j));
      if (selected?.id === job.id) setSelected(updated);
      toast('Marked as applied!', 'success');
    } catch {}
  }

  return (
    <div className="max-w-4xl">
      <div className="mb-6">
        <h1 className="font-display text-3xl font-bold text-txt tracking-tight mb-1">Search Jobs</h1>
        <p className="text-sm text-muted">Search across all scraped positions from top companies</p>
      </div>

      {/* Search form */}
      <form onSubmit={handleSearch} className="card p-5 mb-6 space-y-4">
        <div className="flex gap-3 flex-wrap">
          <div className="relative flex-[2] min-w-48">
            <Search size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-faint pointer-events-none" />
            <input
              className="input pl-9"
              placeholder="Job title, skill, keyword..."
              value={q}
              onChange={e => setQ(e.target.value)}
            />
          </div>
          <div className="relative flex-1 min-w-36">
            <MapPin size={14} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-faint pointer-events-none" />
            <input
              className="input pl-9"
              placeholder="Location or remote"
              value={location}
              onChange={e => setLocation(e.target.value)}
            />
          </div>
          <button type="submit" className="btn btn-primary shrink-0">
            <Search size={14} /> Search
          </button>
        </div>

        {/* Type filter */}
        <div className="flex flex-wrap gap-2">
          {EMPLOYMENT_TYPES.map(t => (
            <button
              key={t}
              type="button"
              className={`chip ${empType === t ? 'active' : ''}`}
              onClick={() => setEmpType(prev => prev === t ? '' : t)}
            >
              {t}
            </button>
          ))}
        </div>
      </form>

      {/* Results */}
      {loading ? (
        <PageLoader text="Searching..." />
      ) : !searched ? (
        <EmptyState
          icon="🔍"
          title="Search for jobs"
          description="Enter a job title, skill, or keyword above to search all positions scraped from top companies."
        />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon="😕"
          title="No results found"
          description="Try a different keyword, broaden the location, or remove the employment type filter."
        />
      ) : (
        <>
          <p className="text-sm text-muted mb-4">{jobs.length} results</p>
          <div className="space-y-3">
            {jobs.map((job, i) => (
              <div key={job.id} className="animate-fade-in" style={{ animationDelay: `${Math.min(i * 40, 300)}ms` }}>
                <JobCard
                  job={{ ...job, score: job.score ?? 0 }}
                  userSkills={userSkills}
                  onSelect={setSelected}
                  onSave={handleSave}
                  onApply={handleApply}
                />
              </div>
            ))}
          </div>
        </>
      )}

      <JobDetailPanel job={selected} onClose={() => setSelected(null)} onSave={handleSave} onApply={handleApply} />
    </div>
  );
}
