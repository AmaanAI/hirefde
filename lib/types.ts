export type CandidateProfile = {
  id: string;
  name: string;
  email?: string;
  phone?: string | null;
  location: string;
  raw_text?: string;
  structured_profile: StructuredProfile;
  skills: string[];
  experience_years: number | null;
  created_at: string;
};

export type StructuredProfile = {
  summary?: string;
  skills: string[];
  experience_years: number | null;
  roles: string[];
  education: string[];
  certifications: string[];
  publications?: string[];
  location: string;
  employment_type: string[];
  work_mode: string[];
  salary_expectation?: string;
  notice_period?: string;
};

export type JobInput = {
  job_title: string;
  company_name: string;
  company_email: string;
  job_description: string;
  location?: string;
  employment_type?: string;
  experience_min?: number | null;
  experience_max?: number | null;
  salary_range?: string;
  embedding: number[];
};

export type MatchResult = {
  candidate: CandidateProfile;
  score: number;
  breakdown: {
    skills: number;
    experience: number;
    domain: number;
    seniority: number;
    preference: number;
    semantic: number;
  };
  reasons: string[];
  gaps: string[];
};
