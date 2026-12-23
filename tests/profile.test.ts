import { describe, expect, it } from "vitest";
import { extractProfile, pdfItemsToText } from "@/lib/profile";
import { candidateSchema } from "@/lib/validation";

describe("resume profile extraction", () => {
  it("preserves positioned PDF lines and recognizes mixed-case section headings", () => {
    const text = pdfItemsToText([
      { str: "Summary", transform: [1, 0, 0, 1, 20, 700] },
      { str: "Product engineer with 5 years of professional experience.", transform: [1, 0, 0, 1, 20, 680] },
      { str: "Experience", transform: [1, 0, 0, 1, 20, 650] },
      { str: "Engineer — Example Co", transform: [1, 0, 0, 1, 20, 630] },
      { str: "Built accessible products.", transform: [1, 0, 0, 1, 20, 610] },
      { str: "Education", transform: [1, 0, 0, 1, 20, 580] },
      { str: "BSc Computer Science — Example University", transform: [1, 0, 0, 1, 20, 560] },
    ]);
    const profile = extractProfile(text, { name: "", location: "" });
    expect(text.split("\n")).toHaveLength(7);
    expect(profile.summary).toContain("Product engineer");
    expect(profile.roles).toContain("Engineer — Example Co");
    expect(profile.roles).toContain("Built accessible products.");
    expect(profile.education).toContain("BSc Computer Science — Example University");
    expect(profile.experience_years).toBe(5);
  });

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
