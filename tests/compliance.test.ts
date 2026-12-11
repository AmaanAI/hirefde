import {describe,it,expect} from "vitest";
import {containsLikelySensitiveIdentifier,sanitizeResumeText,redactContact} from "@/lib/sensitive";
import {candidateSchema,jobSchema} from "@/lib/validation";
const embedding=Array(384).fill(0);
describe("publication safeguards",()=>{
 it("detects common sensitive identifiers",()=>{expect(containsLikelySensitiveIdentifier("SSN 123-45-6789")).toBe(true);expect(containsLikelySensitiveIdentifier("Aadhaar 123456789012")).toBe(true)});
 it("does not flag ordinary resume text",()=>expect(containsLikelySensitiveIdentifier("Senior engineer with 12 years experience")).toBe(false));
 it("removes control characters and normalizes extracted text",()=>expect(sanitizeResumeText("A\u0000B\r\n\n\nC")).toBe("A B\n\nC"));
 it("redacts emails even when resume text inserts spaces around punctuation",()=>{expect(redactContact("Contact ai.name @gmail.com or +1 (555) 123-4567")).toBe("Contact [contact hidden] or [contact hidden]")});
 it("requires affirmative publication and explicit preview",()=>{const d={name:"A B",email:"a@b.com",location:"Delhi",raw_text:"x".repeat(90),structured_profile:{skills:[],experience_years:null,roles:[],education:[],certifications:[],location:"Delhi",employment_type:[],work_mode:[]},embedding,publication_consent:true,show_email:false,show_phone:false,consent_version:"2026-12-11-v1",preview_confirmed:true,sensitive_data_acknowledged:true};expect(candidateSchema.safeParse(d).success).toBe(true);expect(candidateSchema.safeParse({...d,publication_consent:false}).success).toBe(false);expect(candidateSchema.safeParse({...d,preview_confirmed:false}).success).toBe(false)});
 it("requires recruiter terms and job authorization",()=>{const d={job_title:"Engineer",company_name:"Example Ltd",company_email:"jobs@example.com",job_description:"x".repeat(90),embedding,recruiter_terms_accepted:true,recruiter_terms_version:"2026-12-11-v1",job_authorised:true};expect(jobSchema.safeParse(d).success).toBe(true);expect(jobSchema.safeParse({...d,job_authorised:false}).success).toBe(false)});
});
