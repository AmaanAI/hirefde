export const CONSENT_VERSION = "2026-12-11-v1";
const sensitivePatterns = [/\b\d{12}\b/, /\b\d{3}-\d{2}-\d{4}\b/, /\b\d{16}\b/, /\b(?:passport|aadhaar|social security|ssn|tax identification)\b/i];
export function containsLikelySensitiveIdentifier(text:string){return sensitivePatterns.some(pattern=>pattern.test(text));}
export function redactContact(value:string){return value.replace(/[A-Z0-9._%+-]+\s*@\s*[A-Z0-9.-]+(?:\s*\.\s*[A-Z0-9-]+)+/gi,"[contact hidden]").replace(/(?:\+?\d[\d ().-]{7,}\d)/g,"[contact hidden]");}
export function publicSummary(value:string,maxLength=480){
  let text=redactContact(value).replace(/\[contact hidden\]/gi," ");
  const summaryHeadings=[...text.matchAll(/\b(?:PROFESSIONAL\s+)?SUMMARY\b/g)];
  const lastHeading=summaryHeadings[summaryHeadings.length-1];
  if(lastHeading?.index!==undefined) text=text.slice(lastHeading.index+lastHeading[0].length);
  // Stored legacy summaries may contain normal prose such as "years of experience".
  // Only uppercase section labels are treated as headings here.
  text=text.split(/\b(?:SKILLS?|TECHNICAL SKILLS|EXPERIENCE|WORK EXPERIENCE|WORK HISTORY|EDUCATION|ACADEMIC|CERTIFICATIONS?|LICENSES|PROJECTS|PUBLICATIONS)\b/,1)[0];
  text=text.replace(/\b(?:SUMMARY|PROFILE|OBJECTIVE)\b/gi," ").replace(/[|•]+/g," ").replace(/\s+/g," ").trim();
  if(text.length<=maxLength)return text;
  const excerpt=text.slice(0,maxLength+1),boundary=excerpt.lastIndexOf(" ");
  return `${excerpt.slice(0,boundary>maxLength*0.65?boundary:maxLength).trimEnd()}…`;
}
export function sanitizeResumeText(value:string){return value.replace(/\r/g,"\n").replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F\uFEFF]/g," ").replace(/[ \t]+/g," ").replace(/\n{3,}/g,"\n\n").trim().slice(0,30000);}
