'use client';
import { Bookmark, ExternalLink, CheckCircle, MapPin, Clock, Globe } from 'lucide-react';
import { ScoreRing } from '@/components/ui/ScoreRing';
import { CompanyLogo } from '@/components/ui/CompanyLogo';
import { timeAgo } from '@/lib/utils';
import type { Job } from '@/types';

interface JobCardProps {
  job: Job;
  userSkills?: string[];
  onSelect: (job: Job) => void;
  onSave: (job: Job) => void;
  onApply: (job: Job) => void;
}

export function JobCard({ job, userSkills = [], onSelect, onSave, onApply }: JobCardProps) {
  function stop(fn: () => void) {
    return (e: React.MouseEvent) => { e.stopPropagation(); fn(); };
  }

  return (
    <article
      onClick={() => onSelect(job)}
      className="card card-hover group relative flex gap-4 p-5 cursor-pointer"
      style={{ borderLeft: job.is_saved ? '3px solid #43e97b' : '3px solid transparent' }}
    >
      {/* Company logo */}
      <CompanyLogo name={job.company_name} logoUrl={job.logo_url} size={48} />

      {/* Job info */}
      <div className="flex-1 min-w-0">
        <h3 className="font-display font-semibold text-txt text-[15px] tracking-tight mb-1 truncate group-hover:text-white transition-colors">
          {job.title}
        </h3>

        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 mb-2.5">
          <span className="flex items-center gap-1 text-xs text-muted">
            <span className="text-sm">🏢</span>{job.company_name}
          </span>
          <span className="flex items-center gap-1 text-xs text-muted">
            <MapPin size={11} />{job.location || 'Remote'}
          </span>
          {job.employment_type && (
            <span className="flex items-center gap-1 text-xs text-muted">
              <Clock size={11} />{job.employment_type}
            </span>
          )}
          {job.is_remote && (
            <span className="flex items-center gap-1 text-xs font-medium" style={{ color: '#43e97b' }}>
              <Globe size={11} />Remote
            </span>
          )}
          {job.posted_at && (
            <span className="text-xs text-faint ml-auto">{timeAgo(job.posted_at)}</span>
          )}
        </div>

        {/* Skills */}
        {job.skills_required?.length > 0 && (
          <div className="flex flex-wrap gap-1.5 mb-2">
            {job.skills_required.slice(0, 5).map(skill => (
              <span key={skill} className={`skill-tag ${userSkills.includes(skill) ? 'matched' : ''}`}>
                {skill}
              </span>
            ))}
            {job.skills_required.length > 5 && (
              <span className="skill-tag">+{job.skills_required.length - 5}</span>
            )}
          </div>
        )}

        {/* Top reason */}
        {job.reasons?.[0] && (
          <p className="text-xs text-faint">
            <span style={{ color: 'var(--accent)' }}>✦</span> {job.reasons[0]}
          </p>
        )}
      </div>

      {/* Right: score + actions */}
      <div className="flex flex-col items-end gap-2.5 shrink-0">
        <ScoreRing score={job.score ?? 0} />
        <div className="flex gap-1.5">
          <button
            className={`icon-btn ${job.is_saved ? 'active-save' : ''}`}
            onClick={stop(() => onSave(job))}
            title={job.is_saved ? 'Unsave' : 'Save job'}
          >
            <Bookmark size={13} fill={job.is_saved ? 'currentColor' : 'none'} />
          </button>
          <button
            className={`icon-btn ${job.is_applied ? 'active-apply' : ''}`}
            onClick={stop(() => onApply(job))}
            title={job.is_applied ? 'Applied' : 'Mark as applied'}
          >
            {job.is_applied
              ? <CheckCircle size={13} />
              : <ExternalLink size={13} />
            }
          </button>
        </div>
      </div>
    </article>
  );
}
