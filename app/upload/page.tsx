import type { Metadata } from "next";
import { ResumeForm } from "@/components/resume-form";
export const metadata: Metadata={title:"Publish your profile"};
export default function UploadPage(){return <section className="container page-shell"><div className="page-intro"><div className="eyebrow">FOR APPLICANTS</div><h1>Put your experience<br/><em>where opportunity can find it.</em></h1><p>Your resume is processed on your device. We publish the extracted text and profile details only after you review and consent.</p></div><div className="form-card"><ResumeForm/></div></section>;}
