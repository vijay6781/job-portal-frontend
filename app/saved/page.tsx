'use client';
import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { jobsApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { useToast } from '@/components/ui/Toast';
import { JobCard } from '@/components/jobs/JobCard';
import { JobDetailPanel } from '@/components/jobs/JobDetailPanel';
import { PageLoader } from '@/components/ui/Spinner';
import { EmptyState } from '@/components/ui/EmptyState';
import type { Job } from '@/types';

export default function SavedPage() {
  const [jobs, setJobs] = useState<Job[]>([]);
  const [loading, setLoading] = useState(true);
  const [selected, setSelected] = useState<Job | null>(null);
  const { profile } = useAuthStore();
  const { toast } = useToast();
  const router = useRouter();

  useEffect(() => {
    jobsApi.getSaved()
      .then(d => setJobs(d.jobs ?? []))
      .catch(() => toast('Failed to load saved jobs', 'error'))
      .finally(() => setLoading(false));
  }, []);

  async function handleSave(job: Job) {
    try {
      await jobsApi.save(job.id);
      setJobs(p => p.filter(j => j.id !== job.id));
      if (selected?.id === job.id) setSelected(null);
      toast('Removed from saved', 'info');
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
        <h1 className="font-display text-3xl font-bold text-txt tracking-tight mb-1">Saved Jobs</h1>
        <p className="text-sm text-muted">{jobs.length} job{jobs.length !== 1 ? 's' : ''} bookmarked</p>
      </div>

      {loading ? (
        <PageLoader text="Loading saved jobs..." />
      ) : jobs.length === 0 ? (
        <EmptyState
          icon="★"
          title="No saved jobs yet"
          description="Click the bookmark icon on any job card to save it here for later."
          action={
            <button className="btn btn-primary" onClick={() => router.push('/jobs')}>
              Browse matched jobs
            </button>
          }
        />
      ) : (
        <div className="space-y-3">
          {jobs.map((job, i) => (
            <div key={job.id} className="animate-fade-in" style={{ animationDelay: `${Math.min(i * 40, 300)}ms` }}>
              <JobCard
                job={{ ...job, is_saved: true }}
                userSkills={profile?.skills ?? []}
                onSelect={setSelected}
                onSave={handleSave}
                onApply={handleApply}
              />
            </div>
          ))}
        </div>
      )}

      <JobDetailPanel job={selected} onClose={() => setSelected(null)} onSave={handleSave} onApply={handleApply} />
    </div>
  );
}
