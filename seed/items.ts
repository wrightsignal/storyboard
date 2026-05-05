/**
 * Source-of-truth backlog data for ProcessGraph Roadmap.
 * Transcribed from ProcessGraph-Roadmap.xlsx (36 rows).
 *
 * Seeding rules (per PRD §8):
 *  - Critical priority -> initial status `under_consideration`
 *  - Otherwise -> `planned`
 *  - `effort` is nullable; spreadsheet `TBD` becomes null
 *  - `dependency_notes` captures the freeform `Dependencies` text for admin review.
 *    Real dependency edges are wired up later in the admin UI.
 *  - `target_quarter` is left null at seed time; admins assign manually.
 */

import type { Database } from "@/lib/supabase/types";

type Category = Database["public"]["Enums"]["roadmap_category"];
type Priority = Database["public"]["Enums"]["roadmap_priority"];
type Effort = Database["public"]["Enums"]["roadmap_effort"];
type ItemType = Database["public"]["Enums"]["item_type"];

export type SeedItem = {
  externalId: number;
  title: string;
  category: Category;
  type: ItemType;
  priority: Priority;
  effort: Effort | null;
  dependencyNotes: string | null;
  notes: string;
};

export const SEED_ITEMS: SeedItem[] = [
  {
    externalId: 1,
    title: "Chat Functionality",
    category: "frontend",
    type: "sprint",
    priority: "critical",
    effort: "l",
    dependencyNotes: "Depends on: role-aware data access",
    notes:
      "High value, complex. Needs real-time persistence, role-aware access to all data. Most immediate.",
  },
  {
    externalId: 2,
    title: "Multi-tenancy Architecture",
    category: "multi_tenancy",
    type: "sprint",
    priority: "critical",
    effort: "xl",
    dependencyNotes: "Blocks: all enterprise features",
    notes:
      "One instance per client. Need to determine auth strategy (per-client vs unified).",
  },
  {
    externalId: 3,
    title: "Authentication System",
    category: "multi_tenancy",
    type: "feature",
    priority: "critical",
    effort: "l",
    dependencyNotes: "Blocked by: multi-tenancy decisions",
    notes:
      "Unclear if single approach (Clerk) or per-client (Azure AD, etc.). Needs clarification.",
  },
  {
    externalId: 4,
    title: "Role-Based Security",
    category: "multi_tenancy",
    type: "feature",
    priority: "critical",
    effort: "m",
    dependencyNotes: "Depends on: database audit, auth system",
    notes: "Needed before enterprise launch.",
  },
  {
    externalId: 5,
    title: "Database Auditing",
    category: "multi_tenancy",
    type: "feature",
    priority: "high",
    effort: "m",
    dependencyNotes: "Depends on: auth system",
    notes:
      "Low priority now, critical before enterprise. Track all changes.",
  },
  {
    externalId: 6,
    title: "Process Design System",
    category: "processes",
    type: "sprint",
    priority: "high",
    effort: "l",
    dependencyNotes: null,
    notes:
      "Visual design to differentiate: person does, agent does, skill involved. UX research needed.",
  },
  {
    externalId: 7,
    title: "Process Owner Avatars",
    category: "processes",
    type: "feature",
    priority: "high",
    effort: "s",
    dependencyNotes: "Depends on: profile/avatar system",
    notes: "Make human-centric. Avatars wherever people represented.",
  },
  {
    externalId: 8,
    title: "Markdown Support (Upload/Export)",
    category: "processes",
    type: "feature",
    priority: "high",
    effort: "m",
    dependencyNotes: null,
    notes:
      "Add markdown upload (currently TXT/Word). Export as markdown everywhere content exists.",
  },
  {
    externalId: 9,
    title: "Edit/Delete Functionality",
    category: "processes",
    type: "feature",
    priority: "high",
    effort: "m",
    dependencyNotes: null,
    notes: "Add across: processes, experiments, all pages.",
  },
  {
    externalId: 10,
    title: "Transcript Consolidation",
    category: "processes",
    type: "cleanup",
    priority: "high",
    effort: "xs",
    dependencyNotes: null,
    notes:
      "Rename 'discovery transcript' to 'demo transcript'. Make it the only upload option.",
  },
  {
    externalId: 11,
    title: "Navigation Redesign",
    category: "frontend",
    type: "sprint",
    priority: "high",
    effort: "m",
    dependencyNotes: null,
    notes: "Revisit navigation architecture.",
  },
  {
    externalId: 12,
    title: "Production Visual (Process Graph)",
    category: "frontend",
    type: "sprint",
    priority: "high",
    effort: "xl",
    dependencyNotes: "Depends on: graph database",
    notes:
      "Visualize all processes as nodes/edges. See whole business. Possible GDB dependency.",
  },
  {
    externalId: 13,
    title: "Process Page Redesign",
    category: "processes",
    type: "feature",
    priority: "medium",
    effort: "m",
    dependencyNotes: "Depends on: Process Design System",
    notes: "Add iconography, improve visual appeal.",
  },
  {
    externalId: 14,
    title: "Experiment Numbering System",
    category: "experiments",
    type: "feature",
    priority: "high",
    effort: "m",
    dependencyNotes: null,
    notes:
      "Dewey decimal-esque numbering linked to epic/process/department. Remove titles.",
  },
  {
    externalId: 15,
    title: "Experiment Visual Flow",
    category: "experiments",
    type: "feature",
    priority: "medium",
    effort: "m",
    dependencyNotes: null,
    notes:
      "Capture visual process flow. Show where in overall backlog.",
  },
  {
    externalId: 16,
    title: "Experiment Links Capture",
    category: "experiments",
    type: "feature",
    priority: "medium",
    effort: "s",
    dependencyNotes: null,
    notes:
      "Demo stage: capture GitHub links and other relative URLs.",
  },
  {
    externalId: 17,
    title: "Commenting on Experiments",
    category: "experiments",
    type: "feature",
    priority: "medium",
    effort: "m",
    dependencyNotes: null,
    notes:
      "Possibly also on processes. Collaboration feature.",
  },
  {
    externalId: 18,
    title: "Create Process from Node",
    category: "processes",
    type: "feature",
    priority: "medium",
    effort: "m",
    dependencyNotes: null,
    notes:
      "Node becomes trigger or definition of done. Streamline process creation.",
  },
  {
    externalId: 19,
    title: "UI/UX: Process Creation Help",
    category: "processes",
    type: "cleanup",
    priority: "medium",
    effort: "s",
    dependencyNotes: null,
    notes: "Move tips on process creation to more visible spot.",
  },
  {
    externalId: 20,
    title: "Department Selection Removal",
    category: "processes",
    type: "cleanup",
    priority: "medium",
    effort: "xs",
    dependencyNotes: null,
    notes: "Remove department selection from new process page.",
  },
  {
    externalId: 21,
    title: "Org Chart Visual Enhancement",
    category: "org_people_tools",
    type: "feature",
    priority: "medium",
    effort: "m",
    dependencyNotes: null,
    notes: "Improve visual design of org chart.",
  },
  {
    externalId: 22,
    title: "Entity Relationships (People/Agents/Skills)",
    category: "org_people_tools",
    type: "sprint",
    priority: "high",
    effort: "l",
    dependencyNotes: null,
    notes:
      "People→People, Agents→People, Agents⟷Skills, People⟷Skills. Complex entity model.",
  },
  {
    externalId: 23,
    title: "Tools Inventory & Fuzzy Matching",
    category: "org_people_tools",
    type: "sprint",
    priority: "medium",
    effort: "l",
    dependencyNotes: "Depends on: data extraction improvements",
    notes:
      "Map tools across org (Salesforce, Email, Dynamics). Fuzzy match vs free text. High fidelity tracking.",
  },
  {
    externalId: 24,
    title: "OEJDT Personality Test Integration",
    category: "org_people_tools",
    type: "feature",
    priority: "medium",
    effort: "m",
    dependencyNotes: null,
    notes:
      "Jung archetypes test. Proprietary offering. Understand people archetypes.",
  },
  {
    externalId: 25,
    title: "To-Don't Lists Capture",
    category: "org_people_tools",
    type: "feature",
    priority: "medium",
    effort: "m",
    dependencyNotes: null,
    notes:
      "What do people want off their plate? High value AI opportunities.",
  },
  {
    externalId: 26,
    title: "Profile Status Field",
    category: "org_people_tools",
    type: "feature",
    priority: "low",
    effort: "xs",
    dependencyNotes: null,
    notes:
      "'Sometimes I think about...' Personal context/interests.",
  },
  {
    externalId: 27,
    title: "Profile Page Enhancement",
    category: "org_people_tools",
    type: "sprint",
    priority: "medium",
    effort: "m",
    dependencyNotes: "Depends on: items 24-26",
    notes:
      "Consolidate personality, don't-list, status fields.",
  },
  {
    externalId: 28,
    title: "Business Documentation Capture",
    category: "documentation",
    type: "sprint",
    priority: "high",
    effort: "xl",
    dependencyNotes: null,
    notes:
      "HUGE sprint. Handbooks, software docs, long-standing refs. Meaningful context for people/tools.",
  },
  {
    externalId: 29,
    title: "Employee Feedback Loops",
    category: "feedback_loops",
    type: "sprint",
    priority: "high",
    effort: "xl",
    dependencyNotes: "Depends on: business doc capture",
    notes:
      "Proprietary feedback test. Understand employee priorities/pain points vs frustrations.",
  },
  {
    externalId: 30,
    title: "Customer Feedback Loops",
    category: "feedback_loops",
    type: "sprint",
    priority: "high",
    effort: "xl",
    dependencyNotes: "Depends on: business doc capture",
    notes:
      "Similar to employee feedback. Customer-side insights.",
  },
  {
    externalId: 31,
    title: "Observability & Logging",
    category: "backend",
    type: "sprint",
    priority: "medium",
    effort: "l",
    dependencyNotes: null,
    notes:
      "Increase backend observability. How is it running? Monitoring/debugging.",
  },
  {
    externalId: 32,
    title: "ElevenLabs Interviewer Bot",
    category: "frontend",
    type: "sprint",
    priority: "high",
    effort: "xl",
    dependencyNotes: "Depends on: process generation architecture",
    notes:
      "Agentic bot conducting interview during process demo. Architectural decisions needed. Complex.",
  },
  {
    externalId: 33,
    title: "Video Recording Support (MP4)",
    category: "processes",
    type: "feature",
    priority: "low",
    effort: "xl",
    dependencyNotes: "Depends on: significant compute/API changes",
    notes:
      "Upload screen recording instead of transcript. Security/privacy concern (pay vs free). Nice to have.",
  },
  {
    externalId: 34,
    title: "Process Speed Optimization",
    category: "processes",
    type: "feature",
    priority: "low",
    effort: null,
    dependencyNotes: "Depends on: model capabilities",
    notes:
      "Speed up processing. Might be model limitation. Investigate feasibility.",
  },
  {
    externalId: 35,
    title: "Installable Product",
    category: "frontend",
    type: "sprint",
    priority: "medium",
    effort: "xl",
    dependencyNotes: "Depends on: core architecture",
    notes:
      "Self-hosted option. Architectural decisions needed.",
  },
  {
    externalId: 36,
    title: "Cleanup: Process Page UX",
    category: "processes",
    type: "cleanup",
    priority: "low",
    effort: "s",
    dependencyNotes: null,
    notes: "Minor UX improvements, polish.",
  },
];
