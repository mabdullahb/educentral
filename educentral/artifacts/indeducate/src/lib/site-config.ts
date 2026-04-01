// ─────────────────────────────────────────────────────────────
//  EduCentral — Site Configuration
//  Edit this file to update your landing page with real data.
// ─────────────────────────────────────────────────────────────

// ── 1. YOUR WHATSAPP NUMBER ──────────────────────────────────
// Replace with your real WhatsApp number (with country code, no spaces or +)
// Example: "919876543210" for +91 98765 43210
export const WHATSAPP_NUMBER = "919876543210"; // ← CHANGE THIS

// Pre-filled message prospects see when they click WhatsApp
export const WHATSAPP_MESSAGE = "Hi%2C%20I%27m%20interested%20in%20EduCentral%20for%20my%20school";

// ── 2. YOUR CONTACT INFO ─────────────────────────────────────
export const CONTACT_EMAIL = "support@educentral.in"; // ← CHANGE THIS
export const WEBSITE_URL   = "app.educentral.in";     // ← CHANGE THIS (shown in footer)

// ── 3. TESTIMONIALS ──────────────────────────────────────────
// Add real testimonials from your clients here.
// Each entry: { name, role, school, text }
// Leave this array EMPTY until you have real ones — the section
// will automatically hide itself when there are no testimonials.
export const TESTIMONIALS: { name: string; role: string; school: string; text: string }[] = [
  // Example (remove and replace with real ones):
  // {
  //   name: "Razia Begum",
  //   role: "School Owner",
  //   school: "Al-Noor Public School, Lucknow",
  //   text: "EduCentral made fee collection so much easier. I can now track everything from my phone."
  // },
];

// ── 4. FAQ ───────────────────────────────────────────────────
// Update or add questions/answers relevant to your pricing model.
export const FAQ = [
  {
    q: "Can my staff use it without technical training?",
    a: "Yes. EduCentral is built for school teams, not IT experts. Most schools start using it within minutes — no training needed.",
  },
  {
    q: "Does it work for CBSE, ICSE and State Board schools?",
    a: "Yes. EduCentral supports all board types with the correct grading system built in for each.",
  },
  {
    q: "Can we use it on mobile phones?",
    a: "Yes. Teachers can mark attendance from their phone. Owners can view reports from anywhere.",
  },
  {
    q: "How long does setup take?",
    a: "Most schools are up and running in under 3 minutes.",
  },
  {
    q: "Can we manage fees, attendance and results in one place?",
    a: "Yes — that is the core of EduCentral. Attendance, results, fees, payroll and more — all in one system.",
  },
  {
    q: "Is it built for Indian schools?",
    a: "EduCentral is built specifically for Indian schools with CBSE, ICSE and State Board support, INR billing, and Indian compliance.",
  },
  {
    q: "Do you provide onboarding support?",
    a: "Yes. We provide WhatsApp support and our team will help you set up everything step by step.",
  },
];

// ── 5. PRICING SECTION TEXT ──────────────────────────────────
// Update the heading and subtext under the pricing section.
export const PRICING_HEADING  = "Simple plans for small and growing schools";
export const PRICING_SUBTEXT  = "Pricing based on school size. Book a demo to find the right plan.";

// ── 6. FOOTER ────────────────────────────────────────────────
export const FOOTER_TAGLINE = "India's AI-powered school management system for CBSE, ICSE & State Board schools.";
export const FOOTER_YEAR    = "2026"; // Update every year

// ─────────────────────────────────────────────────────────────
// Derived values — do not edit these unless you know what you're doing
// ─────────────────────────────────────────────────────────────
export const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}?text=${WHATSAPP_MESSAGE}`;
