import { notFound } from "next/navigation";
import Link from "next/link";
import { getSupabase } from "@/lib/supabase";
import {ReportForm} from "@/components/report-form";
export async function generateMetadata({params}:{params:Promise<{id:string}>}){const {id}=await params;return {alternates:{canonical:`/jobs/${id}`}};}
export default async function JobPage({params}:{params:Promise<{id:string}>}){const {id}=await params;let job:any=null;try{const {data,error}=await getSupabase().from("jobs").select("id,job_title,company_name,company_email,job_description,location,employment_type,salary_range,created_at").eq("id",id).eq("is_public",true).eq("job_authorised",true).not("recruiter_terms_version","is",null).single();if(error)throw error;job=data;}catch{notFound();}return <section className="container page-shell"><div className="form-card job-detail"><div className="eyebrow">PUBLIC JOB POSTING</div><h1>{job.job_title}</h1><p className="lead">{job.company_name} · {job.location} · {job.employment_type}</p>{job.salary_range&&<p><strong>Salary:</strong> {job.salary_range}</p>}<h2>Job description</h2><pre className="resume-text">{job.job_description}</pre><a className="button" href={`mailto:${job.company_email}?subject=${encodeURIComponent(`Application / enquiry: ${job.job_title}`)}`}>Contact recruiter</a><p className="fine-print">Posted {new Date(job.created_at).toLocaleDateString("en",{dateStyle:"medium"})}. <Link href="/find-talent">Post another job</Link>.</p></div><ReportForm kind="job" targetId={id}/></section>;}


