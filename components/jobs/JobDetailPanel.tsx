'use client';
import { X, MapPin, Clock, Globe, ExternalLink, Bookmark, CheckCircle, CheckCheck } from 'lucide-react';
import { ScoreRing } from '@/components/ui/ScoreRing';
import { CompanyLogo } from '@/components/ui/CompanyLogo';
import { getScoreLabel, timeAgo, sanitizeHtml } from '@/lib/utils';
import type { Job } from '@/types';

interface JobDetailPanelProps {
  job: Job | null;
  onClose: () => void;
  onSave: (job: Job) => void;
  onApply: (job: Job) => void;
}

export function JobDetailPanel({ job, onClose, onSave, onApply }: JobDetailPanelProps) {
  const isOpen = !!job;

  return (
    <>
      {/* Overlay */}
      <div
        className={`fixed inset-0 z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100 pointer-events-auto' : 'opacity-0 pointer-events-none'}`}
        style={{ background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)' }}
        onClick={onClose}
      />

      {/* Panel */}
      <aside
        className={`fixed top-16 right-0 h-[calc(100vh-64px)] w-[480px] z-50 flex flex-col border-l
                    transition-transform duration-300 ease-out overflow-hidden`}
        style={{
          background: 'var(--surface)',
          borderColor: 'var(--border-2)',
          transform: isOpen ? 'translateX(0)' : 'translateX(100%)',
        }}
      >
        {job && (
          <>
            {/* Header */}
            <div className="p-6 border-b shrink-0" style={{ borderColor: 'var(--border)' }}>
              <button
                className="icon-btn absolute top-4 right-4"
                onClick={onClose}
              >
                <X size={15} />
              </button>

              {/* Company + title */}
              <div className="flex items-start gap-4 mb-4 pr-10">
                <CompanyLogo name={job.company_name} logoUrl={job.logo_url} size={56} />
                <div>
                  <h2 className="font-display font-bold text-lg text-txt leading-tight tracking-tight mb-1">
                    {job.title}
                  </h2>
                  <p style={{ color: 'var(--accent)' }} className="text-sm font-medium">
                    {job.company_name}
                  </p>
                </div>
              </div>

              {/* Meta pills */}
              <div className="flex flex-wrap gap-2 mb-4">
                {[
                  { icon: MapPin, text: job.location || 'Remote' },
                  job.employment_type && { icon: Clock, text: job.employment_type },
                  job.is_remote && { icon: Globe, text: 'Remote OK', color: '#43e97b' },
                ].filter(Boolean).map((item: any, i) => (
                  <span key={i}
                    className="flex items-center gap-1.5 text-xs px-2.5 py-1 rounded-full"
                    style={{ background: 'var(--surface-2)', border: '1px solid var(--border)', color: item.color || 'var(--txt-2)' }}
                  >
                    <item.icon size={11} />
                    {item.text}
                  </span>
                ))}
                {job.posted_at && (
                  <span className="text-xs text-faint self-center ml-auto">{timeAgo(job.posted_at)}</span>
                )}
              </div>

              {/* Score summary */}
              <div className="flex items-center gap-4 p-3 rounded-xl" style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
                <ScoreRing score={job.score ?? 0} size={56} />
                <div>
                  <p className="font-semibold text-txt text-sm">{getScoreLabel(job.score ?? 0)} match</p>
                  <p className="text-xs text-muted">Based on your skills & preferences</p>
                </div>
              </div>
            </div>

            {/* Scrollable body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">

              {/* AI match analysis */}
              {(job.reasons?.length > 0 || job.missing_skills?.filter(s => s && !s.toLowerCase().includes('not specified')).length > 0) && (
                <div className="rounded-xl p-4 space-y-2" style={{ background: 'var(--surface-2)', border: '1px solid var(--border)' }}>
                  <p className="section-title mb-3">AI Match Analysis</p>
                  {job.reasons?.map((r, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-sm text-muted">
                      <CheckCircle size={14} className="shrink-0 mt-0.5" style={{ color: '#43e97b' }} />
                      {r}
                    </div>
                  ))}
                  {job.missing_skills?.filter(s => s && !s.toLowerCase().includes('not specified')).map((s, i) => (
                    <div key={i} className="flex items-start gap-2.5 text-sm text-faint">
                      <span className="shrink-0 mt-0.5 text-xs" style={{ color: 'var(--accent-2)' }}>○</span>
                      Consider learning: <strong className="text-muted ml-1">{s}</strong>
                    </div>
                  ))}
                </div>
              )}

              {/* Skills required */}
              {job.skills_required?.length > 0 && (
                <div>
                  <p className="section-title mb-3">Skills Required</p>
                  <div className="flex flex-wrap gap-2">
                    {job.skills_required.map(s => (
                      <span key={s} className="skill-tag text-xs">{s}</span>
                    ))}
                  </div>
                </div>
              )}

              {/* Description */}
              {job.description && (
                <div>
                  <p className="section-title mb-3">About this role</p>
                  <div 
                    className="space-y-3"
                    style={{
                      color: 'var(--txt-2)',
                      fontSize: '14px',
                      lineHeight: '1.6'
                    }}
                    dangerouslySetInnerHTML={{ 
                      __html: sanitizeHtml(job.description)
                        .replace(/<h([1-6])>/g, '<h$1 style="font-weight: 700; font-size: ${14 + (7-$1)*2}px; margin-top: 1rem; margin-bottom: 0.75rem; color: var(--txt); display: block;">')
                        .replace(/<h1>/g, '<h1 style="font-weight: 700; font-size: 22px; margin-top: 1rem; margin-bottom: 0.75rem; color: var(--txt);">')
                        .replace(/<h2>/g, '<h2 style="font-weight: 700; font-size: 18px; margin-top: 1rem; margin-bottom: 0.75rem; color: var(--txt);">')
                        .replace(/<h3>/g, '<h3 style="font-weight: 600; font-size: 16px; margin-top: 0.75rem; margin-bottom: 0.5rem; color: var(--txt);">')
                        .replace(/<p>/g, '<p style="margin-bottom: 0.75rem; line-height: 1.6;">')
                        .replace(/<div>/g, '<div style="margin-bottom: 0.75rem;">')
                        .replace(/<li>/g, '<li style="margin-left: 1.5rem; margin-bottom: 0.5rem; line-height: 1.6;">')
                        .replace(/<ul>/g, '<ul style="list-style-type: disc; margin-bottom: 1rem; padding-left: 0;">')
                        .replace(/<ol>/g, '<ol style="list-style-type: decimal; margin-bottom: 1rem; margin-left: 1.5rem; padding-left: 0;">')
                        .replace(/<a /g, '<a style="color: var(--accent); text-decoration: underline; cursor: pointer;" ')
                        .replace(/<strong>/g, '<strong style="color: var(--txt); font-weight: 600;">')
                        .replace(/<b>/g, '<b style="color: var(--txt); font-weight: 600;">')
                        .replace(/<u>/g, '<u style="text-decoration: underline;">')
                        .replace(/<em>/g, '<em style="font-style: italic; color: var(--txt-2);">')
                        .replace(/<i>/g, '<i style="font-style: italic; color: var(--txt-2);">')
                        .replace(/<span/g, '<span style="color: inherit;"')
                    }}
                  />
                </div>
              )}

              {/* Requirements */}
              {job.requirements && (
                <div>
                  <p className="section-title mb-3">Requirements</p>
                  <div 
                    className="space-y-3"
                    style={{
                      color: 'var(--txt-2)',
                      fontSize: '14px',
                      lineHeight: '1.6'
                    }}
                    dangerouslySetInnerHTML={{ 
                      __html: sanitizeHtml(job.requirements)
                        .replace(/<h1>/g, '<h1 style="font-weight: 700; font-size: 22px; margin-top: 1rem; margin-bottom: 0.75rem; color: var(--txt);">')
                        .replace(/<h2>/g, '<h2 style="font-weight: 700; font-size: 18px; margin-top: 1rem; margin-bottom: 0.75rem; color: var(--txt);">')
                        .replace(/<h3>/g, '<h3 style="font-weight: 600; font-size: 16px; margin-top: 0.75rem; margin-bottom: 0.5rem; color: var(--txt);">')
                        .replace(/<p>/g, '<p style="margin-bottom: 0.75rem; line-height: 1.6;">')
                        .replace(/<div>/g, '<div style="margin-bottom: 0.75rem;">')
                        .replace(/<li>/g, '<li style="margin-left: 1.5rem; margin-bottom: 0.5rem; line-height: 1.6;">')
                        .replace(/<ul>/g, '<ul style="list-style-type: disc; margin-bottom: 1rem; padding-left: 0;">')
                        .replace(/<ol>/g, '<ol style="list-style-type: decimal; margin-bottom: 1rem; margin-left: 1.5rem; padding-left: 0;">')
                        .replace(/<a /g, '<a style="color: var(--accent); text-decoration: underline; cursor: pointer;" ')
                        .replace(/<strong>/g, '<strong style="color: var(--txt); font-weight: 600;">')
                        .replace(/<b>/g, '<b style="color: var(--txt); font-weight: 600;">')
                        .replace(/<u>/g, '<u style="text-decoration: underline;">')
                        .replace(/<em>/g, '<em style="font-style: italic; color: var(--txt-2);">')
                        .replace(/<i>/g, '<i style="font-style: italic; color: var(--txt-2);">')
                        .replace(/<span/g, '<span style="color: inherit;"')
                    }}
                  />
                </div>
              )}
            </div>

            {/* Footer actions */}
            <div className="p-4 border-t flex gap-2.5 shrink-0" style={{ borderColor: 'var(--border)' }}>
              <a
                href={job.apply_url}
                target="_blank"
                rel="noopener noreferrer"
                className="btn btn-primary flex-1 justify-center no-underline"
              >
                Apply Now <ExternalLink size={13} />
              </a>
              <button
                className={`btn btn-ghost gap-2 ${job.is_saved ? 'text-accent-3' : ''}`}
                style={job.is_saved ? { borderColor: 'rgba(67,233,123,0.3)', color: '#43e97b' } : {}}
                onClick={() => onSave(job)}
              >
                <Bookmark size={14} fill={job.is_saved ? 'currentColor' : 'none'} />
                {job.is_saved ? 'Saved' : 'Save'}
              </button>
              {!job.is_applied && (
                <button className="btn btn-ghost gap-2" onClick={() => onApply(job)}>
                  <CheckCheck size={14} /> Applied
                </button>
              )}
            </div>
          </>
        )}
      </aside>
    </>
  );
}
