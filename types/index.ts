export interface User {
  id: string;
  name: string;
  email: string;
  created_at: string;
}

export interface UserProfile {
  id: string;
  user_id: string;
  skills: string[];
  experience_years: number;
  current_position: string;
  preferred_roles: string[];
  preferred_locations: string[];
  min_salary: number | null;
  max_salary: number | null;
  employment_type: string[];
  notice_period_days: number;
  resume_url: string | null;
  linkedin_url: string | null;
  github_url: string | null;
  notify_email: boolean;
  notify_frequency: 'instant' | 'daily' | 'weekly';
  updated_at: string;
}

export interface Company {
  id: string;
  name: string;
  slug: string;
  website: string | null;
  logo_url: string | null;
  ats_type: string;
}

export interface Job {
  id: string;
  company_id: string;
  external_id: string;
  title: string;
  description: string | null;
  requirements: string | null;
  location: string;
  is_remote: boolean;
  employment_type: string;
  experience_min: number | null;
  experience_max: number | null;
  salary_min: number | null;
  salary_max: number | null;
  salary_currency: string;
  skills_required: string[];
  apply_url: string;
  source: string;
  is_active: boolean;
  posted_at: string;
  created_at: string;
  // Joined fields
  company_name: string;
  logo_url: string | null;
  website: string | null;
  // Match fields
  score: number;
  reasons: string[];
  missing_skills: string[];
  is_saved: boolean;
  is_applied: boolean;
}

export interface Pagination {
  total: number;
  page: number;
  limit: number;
  pages: number;
}

export interface JobsResponse {
  success: boolean;
  jobs: Job[];
  pagination: Pagination;
}

export interface AdminStats {
  total_users: number;
  active_jobs: number;
  active_companies: number;
  high_quality_matches: number;
}
