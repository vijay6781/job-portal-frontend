'use client';
import { useState, useEffect } from 'react';
import { Plus, X, Save } from 'lucide-react';
import { profileApi } from '@/lib/api';
import { useAuthStore } from '@/store/authStore';
import { useToast } from '@/components/ui/Toast';
import { PageLoader } from '@/components/ui/Spinner';

const EMPLOYMENT_TYPES = ['full-time', 'part-time', 'contract', 'remote', 'internship'];
const FREQUENCIES = ['instant', 'daily', 'weekly'] as const;

function TagInput({
  label, values, onAdd, onRemove, placeholder, color,
}: {
  label: string; values: string[]; onAdd: (v: string) => void;
  onRemove: (v: string) => void; placeholder: string; color?: string;
}) {
  const [input, setInput] = useState('');
  function add() { if (input.trim()) { onAdd(input.trim()); setInput(''); } }
  return (
    <div>
      <label className="block text-xs font-medium text-muted mb-2">{label}</label>
      <div className="flex gap-2 mb-2.5">
        <input
          className="input flex-1"
          placeholder={placeholder}
          value={input}
          onChange={e => setInput(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), add())}
        />
        <button className="btn btn-ghost btn-sm" onClick={add}><Plus size={14} /></button>
      </div>
      <div className="flex flex-wrap gap-2">
        {values.map(v => (
          <span key={v}
            className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-medium"
            style={color ? { background: color + '15', border: `1px solid ${color}30`, color } : {}}
          >
            {!color && <span className="font-mono">{v}</span>}
            {color && v}
            <button onClick={() => onRemove(v)} className="hover:opacity-70 transition-opacity">
              <X size={11} />
            </button>
          </span>
        ))}
        {values.length === 0 && <span className="text-xs text-faint">None added</span>}
      </div>
    </div>
  );
}

export default function ProfilePage() {
  const { profile, setProfile } = useAuthStore();
  const { toast } = useToast();
  const [loading, setLoading] = useState(!profile);
  const [saving, setSaving] = useState(false);
  const [form, setForm] = useState<any>({
    skills: [], experience_years: '', current_position: '',
    preferred_roles: [], preferred_locations: [], employment_type: [],
    notify_email: true, notify_frequency: 'daily',
    linkedin_url: '', github_url: '', min_salary: '', max_salary: '',
  });

  useEffect(() => {
    if (profile) { setForm({ ...form, ...profile }); setLoading(false); return; }
    profileApi.get()
      .then(d => { setForm({ ...form, ...d.profile }); setProfile(d.profile); })
      .catch(() => toast('Failed to load profile', 'error'))
      .finally(() => setLoading(false));
  }, []);

  function set(key: string, val: any) { setForm((p: any) => ({ ...p, [key]: val })); }
  function addTag(key: string, val: string) {
    if (!form[key].includes(val)) set(key, [...form[key], val]);
  }
  function removeTag(key: string, val: string) { set(key, form[key].filter((v: string) => v !== val)); }
  function toggleType(t: string) {
    set('employment_type', form.employment_type.includes(t)
      ? form.employment_type.filter((v: string) => v !== t)
      : [...form.employment_type, t]
    );
  }

  async function handleSave() {
    setSaving(true);
    try {
      const payload = {
        ...form,
        experience_years: form.experience_years ? parseFloat(form.experience_years) : undefined,
        min_salary: form.min_salary ? parseInt(form.min_salary) : undefined,
        max_salary: form.max_salary ? parseInt(form.max_salary) : undefined,
      };
      const data = await profileApi.update(payload);
      setProfile(data.profile);
      toast('Profile saved! Re-matching jobs in background...', 'success');
    } catch (err: any) {
      toast(err.message || 'Failed to save', 'error');
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <PageLoader text="Loading profile..." />;

  return (
    <div className="max-w-3xl">
      {/* Header */}
      <div className="flex items-start justify-between mb-8">
        <div>
          <h1 className="font-display text-3xl font-bold text-txt tracking-tight mb-1">Your Profile</h1>
          <p className="text-sm text-muted">Keep this updated for the best AI job matching</p>
        </div>
        <button className="btn btn-primary" onClick={handleSave} disabled={saving}>
          {saving
            ? <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            : <Save size={14} />
          }
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </div>

      <div className="space-y-5">

        {/* Skills */}
        <div className="card p-6">
          <h2 className="font-display font-semibold text-txt mb-4 flex items-center gap-2">
            ⚡ Skills
          </h2>
          <TagInput
            label="Add your technical skills"
            values={form.skills}
            onAdd={v => addTag('skills', v)}
            onRemove={v => removeTag('skills', v)}
            placeholder="e.g. Node.js, AWS, React..."
          />
        </div>

        {/* Experience */}
        <div className="card p-6">
          <h2 className="font-display font-semibold text-txt mb-4">👤 Experience</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">Current Position</label>
              <input className="input" placeholder="e.g. Backend Engineer"
                value={form.current_position || ''} onChange={e => set('current_position', e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">Years of Experience</label>
              <input className="input" type="number" step="0.5" min="0" placeholder="3.8"
                value={form.experience_years || ''} onChange={e => set('experience_years', e.target.value)} />
            </div>
          </div>
        </div>

        {/* Job preferences */}
        <div className="card p-6 space-y-5">
          <h2 className="font-display font-semibold text-txt">🎯 Job Preferences</h2>

          <TagInput
            label="Preferred Roles"
            values={form.preferred_roles}
            onAdd={v => addTag('preferred_roles', v)}
            onRemove={v => removeTag('preferred_roles', v)}
            placeholder="e.g. Senior Backend Engineer"
            color="#ff6584"
          />

          <TagInput
            label="Preferred Locations"
            values={form.preferred_locations}
            onAdd={v => addTag('preferred_locations', v)}
            onRemove={v => removeTag('preferred_locations', v)}
            placeholder="e.g. Remote, Delhi, Bangalore"
            color="#43e97b"
          />

          <div>
            <label className="block text-xs font-medium text-muted mb-2">Employment Type</label>
            <div className="flex flex-wrap gap-2">
              {EMPLOYMENT_TYPES.map(t => (
                <button key={t} type="button"
                  className={`chip ${form.employment_type?.includes(t) ? 'active' : ''}`}
                  onClick={() => toggleType(t)}
                >
                  {t}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">Min Salary (INR/year)</label>
              <input className="input" type="number" placeholder="e.g. 1500000"
                value={form.min_salary || ''} onChange={e => set('min_salary', e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">Max Salary (INR/year)</label>
              <input className="input" type="number" placeholder="e.g. 3000000"
                value={form.max_salary || ''} onChange={e => set('max_salary', e.target.value)} />
            </div>
          </div>
        </div>

        {/* Links */}
        <div className="card p-6">
          <h2 className="font-display font-semibold text-txt mb-4">🔗 Links</h2>
          <div className="space-y-3">
            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">LinkedIn URL</label>
              <input className="input" placeholder="https://linkedin.com/in/..."
                value={form.linkedin_url || ''} onChange={e => set('linkedin_url', e.target.value)} />
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-1.5">GitHub URL</label>
              <input className="input" placeholder="https://github.com/..."
                value={form.github_url || ''} onChange={e => set('github_url', e.target.value)} />
            </div>
          </div>
        </div>

        {/* Notifications */}
        <div className="card p-6">
          <h2 className="font-display font-semibold text-txt mb-4">🔔 Notifications</h2>
          <div className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-muted mb-2">Email Notifications</label>
              <div className="flex gap-2">
                {[true, false].map(v => (
                  <button key={String(v)} type="button"
                    className={`chip ${form.notify_email === v ? 'active' : ''}`}
                    onClick={() => set('notify_email', v)}
                  >
                    {v ? '✓ Enabled' : '✕ Disabled'}
                  </button>
                ))}
              </div>
            </div>
            <div>
              <label className="block text-xs font-medium text-muted mb-2">Notification Frequency</label>
              <div className="flex gap-2">
                {FREQUENCIES.map(f => (
                  <button key={f} type="button"
                    className={`chip ${form.notify_frequency === f ? 'active' : ''}`}
                    onClick={() => set('notify_frequency', f)}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Save button bottom */}
        <div className="flex justify-end pt-2 pb-8">
          <button className="btn btn-primary px-8" onClick={handleSave} disabled={saving}>
            {saving ? 'Saving...' : '✓ Save All Changes'}
          </button>
        </div>
      </div>
    </div>
  );
}
