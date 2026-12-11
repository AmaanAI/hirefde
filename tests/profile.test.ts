import { describe, expect, it } from "vitest";
import { extractProfile } from "@/lib/profile";
import { candidateSchema } from "@/lib/validation";

describe("resume profile extraction", () => {
  it("keeps full experience, education, and publication sections", () => {
    const bullets = Array.from({ length: 12 }, (_, i) => `• Delivered measurable outcome ${i + 1} with Python, PostgreSQL, and a production AI system.`).join("\n");
    const resume = [
      "Mohd Sample", "SUMMARY", "AI architect with five years building production systems.",
      "SKILLS", "Python, JavaScript, LangGraph, Supabase, RAG",
      "PROFESSIONAL EXPERIENCE", "Lead Data Scientist, Example Co", "02/2024 – Present | Lucknow",
      bullets + " Processed the launch. Data Scientist, Example Two 02/2022 – 10/2023", "EDUCATION", "Example University, Master of Computer Applications 04/2019 – 06/2021 Example University, Bachelor of Computer Applications 03/2016 – 04/2019",
      "PUBLICATIONS", "Example Research: A practical study of AI systems.", "Published in Example Journal, 2024.",
    ].join("\n");
    const profile = extractProfile(resume, { name: "Mohd Sample", location: "Lucknow" });
    expect(profile.summary).toContain("AI architect with five years");
    expect(profile.roles.length).toBeGreaterThan(10);
    expect(profile.roles.join(" ")).toContain("Delivered measurable outcome 12");
    expect(profile.roles.some(role => role.startsWith("Data Scientist, Example Two"))).toBe(true);
    expect(profile.education).toHaveLength(2);
    expect(profile.education.join(" ")).toContain("Master of Computer Applications");
    expect(profile.publications?.join(" ")).toContain("Example Journal");
    expect(profile.skills).toContain("langgraph");
    expect(profile.skills).toContain("supabase");
    expect(candidateSchema.safeParse({ name: "Mohd Sample", email: "person@example.com", location: "Lucknow", raw_text: resume, structured_profile: profile, embedding: Array(384).fill(0), publication_consent: true, show_email: false, show_phone: false, consent_version: "2026-12-11-v1", preview_confirmed: true, sensitive_data_acknowledged: true }).success).toBe(true);
  });
});
