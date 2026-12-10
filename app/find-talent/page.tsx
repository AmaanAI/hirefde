import type { Metadata } from "next";
import { JobForm } from "@/components/job-form";
export const metadata:Metadata={title:"Find talent"};
export default function FindTalentPage(){return <section className="container page-shell"><div className="page-intro"><div className="eyebrow">FOR RECRUITERS</div><h1>Describe the role.<br/><em>Discover the people.</em></h1><p>Publish a job description and search the public talent directory. No recruiter account or subscription required.</p></div><div className="form-card"><JobForm/></div></section>;}
