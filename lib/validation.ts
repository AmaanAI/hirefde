import { z } from "zod";

const embedding = z.array(z.number().finite()).length(384);
const email = z.string().trim().email().max(254);

export const candidateSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email,
  phone: z.string().trim().max(40).optional().nullable(),
  location: z.string().trim().min(2).max(120),
  raw_text: z.string().trim().min(80).max(30000),
  structured_profile: z.object({
    summary: z.string().max(1200).optional(),
    skills: z.array(z.string().trim().min(1).max(60)).max(80),
    experience_years: z.number().min(0).max(60).nullable(),
    roles: z.array(z.string().max(160)).max(30),
    education: z.array(z.string().max(200)).max(30),
    certifications: z.array(z.string().max(160)).max(30),
    location: z.string().max(120),
    employment_type: z.array(z.string().max(40)).max(10),
    work_mode: z.array(z.string().max(40)).max(10),
    salary_expectation: z.string().max(100).optional(),
    notice_period: z.string().max(100).optional(),
  }),
  embedding,
  consent: z.literal(true),
  website: z.string().max(0).optional(),
  turnstileToken: z.string().optional(),
});

export const jobSchema = z.object({
  job_title: z.string().trim().min(2).max(160),
  company_name: z.string().trim().min(2).max(160),
  company_email: email,
  job_description: z.string().trim().min(80).max(20000),
  location: z.string().trim().max(120).optional().default("Not specified"),
  employment_type: z.string().max(60).optional().default("Not specified"),
  experience_min: z.number().min(0).max(60).nullable().optional(),
  experience_max: z.number().min(0).max(60).nullable().optional(),
  salary_range: z.string().max(100).optional(),
  embedding,
  consent: z.literal(true),
  website: z.string().max(0).optional(),
  turnstileToken: z.string().optional(),
});

export const matchSchema = z.object({
  embedding,
  query: z.string().trim().min(20).max(20000),
  location: z.string().max(120).optional(),
  experience_min: z.number().min(0).max(60).nullable().optional(),
  experience_max: z.number().min(0).max(60).nullable().optional(),
  limit: z.number().int().min(1).max(100).default(30),
  offset: z.number().int().min(0).default(0),
});
