export type BoardType = "CBSE" | "ICSE" | "State Board";
export type ClassGroup = "pre-primary" | "primary" | "middle" | "secondary" | "senior-secondary";

export function getClassGroup(gradeNum: number): ClassGroup {
  if (gradeNum <= 0) return "pre-primary";
  if (gradeNum <= 5) return "primary";
  if (gradeNum <= 8) return "middle";
  if (gradeNum <= 10) return "secondary";
  return "senior-secondary";
}

export function extractGradeNum(className: string): number {
  const match = className.match(/(\d+)/);
  return match ? parseInt(match[1]) : 0;
}

// ── GRADING FUNCTIONS ──────────────────────────────────────────────────────

function cbseGrade(pct: number, group: ClassGroup): { grade: string; points?: number } {
  if (group === "secondary") {
    if (pct >= 91) return { grade: "A1", points: 10 };
    if (pct >= 81) return { grade: "A2", points: 9 };
    if (pct >= 71) return { grade: "B1", points: 8 };
    if (pct >= 61) return { grade: "B2", points: 7 };
    if (pct >= 51) return { grade: "C1", points: 6 };
    if (pct >= 41) return { grade: "C2", points: 5 };
    if (pct >= 33) return { grade: "D", points: 4 };
    return { grade: "E", points: 0 };
  }
  if (group === "senior-secondary") {
    if (pct >= 91) return { grade: "A1" };
    if (pct >= 81) return { grade: "A2" };
    if (pct >= 71) return { grade: "B1" };
    if (pct >= 61) return { grade: "B2" };
    if (pct >= 51) return { grade: "C1" };
    if (pct >= 41) return { grade: "C2" };
    if (pct >= 33) return { grade: "D" };
    return { grade: "E (Fail)" };
  }
  // Classes 1–8
  if (pct >= 91) return { grade: "A+" };
  if (pct >= 75) return { grade: "A" };
  if (pct >= 60) return { grade: "B" };
  if (pct >= 45) return { grade: "C" };
  if (pct >= 33) return { grade: "D" };
  return { grade: "E (Fail)" };
}

function icseGrade(pct: number): { grade: string } {
  if (pct >= 75) return { grade: "A" };
  if (pct >= 60) return { grade: "B" };
  if (pct >= 45) return { grade: "C" };
  if (pct >= 35) return { grade: "D" };
  return { grade: "E (Fail)" };
}

function stateBoardGrade(pct: number): { grade: string } {
  if (pct >= 91) return { grade: "O" };
  if (pct >= 81) return { grade: "A+" };
  if (pct >= 71) return { grade: "A" };
  if (pct >= 61) return { grade: "B+" };
  if (pct >= 51) return { grade: "B" };
  if (pct >= 41) return { grade: "C" };
  if (pct >= 33) return { grade: "D" };
  return { grade: "F (Fail)" };
}

export function getGrade(pct: number, board: BoardType, classGroup: ClassGroup): string {
  switch (board) {
    case "CBSE":       return cbseGrade(pct, classGroup).grade;
    case "ICSE":       return icseGrade(pct).grade;
    case "State Board": return stateBoardGrade(pct).grade;
  }
}

export function getCGPA(entries: { pct: number }[], group: ClassGroup): number | null {
  if (group !== "secondary") return null;
  const total = entries.reduce((acc, e) => acc + (cbseGrade(e.pct, "secondary").points ?? 0), 0);
  return Math.round((total / entries.length) * 10) / 10;
}

// ── EXAM TYPES ──────────────────────────────────────────────────────────────

export const BOARD_EXAMS: Record<BoardType, string[]> = {
  "CBSE":        ["Periodic Test 1 (PT1)", "Periodic Test 2 (PT2)", "Half Yearly", "Annual Exam", "Pre-Board"],
  "ICSE":        ["Internal Assessment", "Preliminary Exam", "Annual (Board) Exam"],
  "State Board": ["Term 1", "Term 2", "Annual Exam", "Supplementary"],
};

// ── SUBJECTS ────────────────────────────────────────────────────────────────

export const BOARD_SUBJECTS: Record<BoardType, Record<ClassGroup, string[]>> = {
  "CBSE": {
    "pre-primary": ["English", "Hindi", "Mathematics", "Drawing & Art", "Activity"],
    "primary": ["English", "Hindi", "Mathematics", "EVS (Environmental Studies)", "Art & Craft", "General Knowledge", "Physical Education"],
    "middle": ["English", "Hindi", "Sanskrit", "Mathematics", "Science", "Social Science", "Computer Science", "Art"],
    "secondary": ["English (Core)", "Hindi (Core)", "Sanskrit", "Mathematics (Standard)", "Mathematics (Basic)", "Science", "Social Science", "Computer Applications", "Information Technology"],
    "senior-secondary": [
      "English (Core)", "Hindi (Elective)", "Physics", "Chemistry", "Mathematics",
      "Biology", "Computer Science", "Informatics Practices",
      "Accountancy", "Business Studies", "Economics",
      "History", "Geography", "Political Science", "Physical Education",
    ],
  },
  "ICSE": {
    "pre-primary": ["English", "Hindi", "Mathematics", "Drawing", "Activity"],
    "primary": ["English", "Hindi", "Mathematics", "EVS", "Art", "Physical Education"],
    "middle": ["English I", "English II", "Mathematics", "History & Civics", "Geography", "Science", "Hindi", "Computer Applications"],
    "secondary": ["English I", "English II", "History & Civics", "Geography", "Mathematics", "Physics", "Chemistry", "Biology", "Computer Applications", "Hindi", "Environmental Science"],
    "senior-secondary": ["English", "Physics", "Chemistry", "Mathematics", "Biology", "Computer Science", "Economics", "Commerce", "Accounts", "Hindi", "History", "Geography"],
  },
  "State Board": {
    "pre-primary": ["English", "Regional Language", "Mathematics", "Drawing"],
    "primary": ["English", "Regional Language", "Mathematics", "EVS", "Art", "Physical Education"],
    "middle": ["English", "Regional Language", "Mathematics", "Science", "Social Science", "Computer"],
    "secondary": ["English", "Regional Language", "Mathematics", "Science", "Social Science", "Computer Applications"],
    "senior-secondary": ["English", "Regional Language", "Physics", "Chemistry", "Mathematics", "Biology", "History", "Geography", "Economics", "Accountancy", "Business Studies"],
  },
};

// ── GRADING SCALE INFO (for settings display) ────────────────────────────────

export interface GradeRow { grade: string; range: string; color: string; }
export interface GradeScale { label: string; grades: GradeRow[]; }

export const GRADE_SCALES: Record<BoardType, GradeScale[]> = {
  "CBSE": [
    {
      label: "Classes 1–8 (Primary & Middle)",
      grades: [
        { grade: "A+", range: "91–100%", color: "bg-emerald-100 text-emerald-700" },
        { grade: "A",  range: "75–90%",  color: "bg-emerald-100 text-emerald-700" },
        { grade: "B",  range: "60–74%",  color: "bg-blue-100 text-blue-700" },
        { grade: "C",  range: "45–59%",  color: "bg-amber-100 text-amber-700" },
        { grade: "D",  range: "33–44%",  color: "bg-orange-100 text-orange-700" },
        { grade: "E",  range: "Below 33% — Fail", color: "bg-red-100 text-red-700" },
      ],
    },
    {
      label: "Classes 9–10 (CGPA System)",
      grades: [
        { grade: "A1 — 10 pts", range: "91–100%", color: "bg-emerald-100 text-emerald-700" },
        { grade: "A2 — 9 pts",  range: "81–90%",  color: "bg-emerald-100 text-emerald-700" },
        { grade: "B1 — 8 pts",  range: "71–80%",  color: "bg-blue-100 text-blue-700" },
        { grade: "B2 — 7 pts",  range: "61–70%",  color: "bg-blue-100 text-blue-700" },
        { grade: "C1 — 6 pts",  range: "51–60%",  color: "bg-amber-100 text-amber-700" },
        { grade: "C2 — 5 pts",  range: "41–50%",  color: "bg-amber-100 text-amber-700" },
        { grade: "D  — 4 pts",  range: "33–40%",  color: "bg-orange-100 text-orange-700" },
        { grade: "E  — Fail",   range: "Below 33%", color: "bg-red-100 text-red-700" },
      ],
    },
    {
      label: "Classes 11–12 (Senior Secondary)",
      grades: [
        { grade: "A1", range: "91–100%", color: "bg-emerald-100 text-emerald-700" },
        { grade: "A2", range: "81–90%",  color: "bg-emerald-100 text-emerald-700" },
        { grade: "B1", range: "71–80%",  color: "bg-blue-100 text-blue-700" },
        { grade: "B2", range: "61–70%",  color: "bg-blue-100 text-blue-700" },
        { grade: "C1", range: "51–60%",  color: "bg-amber-100 text-amber-700" },
        { grade: "C2", range: "41–50%",  color: "bg-amber-100 text-amber-700" },
        { grade: "D",  range: "33–40%",  color: "bg-orange-100 text-orange-700" },
        { grade: "E",  range: "Below 33% — Fail", color: "bg-red-100 text-red-700" },
      ],
    },
  ],
  "ICSE": [
    {
      label: "All Classes (ICSE / ISC)",
      grades: [
        { grade: "A", range: "75–100%",  color: "bg-emerald-100 text-emerald-700" },
        { grade: "B", range: "60–74%",   color: "bg-blue-100 text-blue-700" },
        { grade: "C", range: "45–59%",   color: "bg-amber-100 text-amber-700" },
        { grade: "D", range: "35–44%",   color: "bg-orange-100 text-orange-700" },
        { grade: "E", range: "Below 35% — Fail", color: "bg-red-100 text-red-700" },
      ],
    },
  ],
  "State Board": [
    {
      label: "All Classes",
      grades: [
        { grade: "O  — Outstanding", range: "91–100%", color: "bg-emerald-100 text-emerald-700" },
        { grade: "A+ — Excellent",   range: "81–90%",  color: "bg-emerald-100 text-emerald-700" },
        { grade: "A  — Very Good",   range: "71–80%",  color: "bg-blue-100 text-blue-700" },
        { grade: "B+ — Good",        range: "61–70%",  color: "bg-blue-100 text-blue-700" },
        { grade: "B  — Above Avg",   range: "51–60%",  color: "bg-amber-100 text-amber-700" },
        { grade: "C  — Average",     range: "41–50%",  color: "bg-amber-100 text-amber-700" },
        { grade: "D  — Pass",        range: "33–40%",  color: "bg-orange-100 text-orange-700" },
        { grade: "F  — Fail",        range: "Below 33%", color: "bg-red-100 text-red-700" },
      ],
    },
  ],
};

// ── GRADE COLOR HELPER ────────────────────────────────────────────────────────

export function gradeColor(g: string): string {
  const u = g.toUpperCase();
  if (u === "O" || u.startsWith("A")) return "bg-emerald-100 text-emerald-700";
  if (u.startsWith("B")) return "bg-blue-100 text-blue-700";
  if (u.startsWith("C")) return "bg-amber-100 text-amber-700";
  if (u.startsWith("D")) return "bg-orange-100 text-orange-700";
  return "bg-red-100 text-red-700";
}

// ── BOARD DESCRIPTIONS ────────────────────────────────────────────────────────

export const BOARD_INFO: Record<BoardType, { full: string; body: string; passPercent: number }> = {
  "CBSE": {
    full: "Central Board of Secondary Education",
    body: "National level board under MHRD, Government of India. NCERT curriculum. Grading based on 10-point CGPA for Classes 9–10.",
    passPercent: 33,
  },
  "ICSE": {
    full: "Indian Certificate of Secondary Education",
    body: "Conducted by CISCE. Known for its comprehensive syllabus and emphasis on English. Percentage-based grading with a higher pass mark.",
    passPercent: 35,
  },
  "State Board": {
    full: "State Board (UP / Maharashtra / TN / etc.)",
    body: "Board affiliated with your state education department. Uses an O / A+ / A grading system with regional language integration.",
    passPercent: 33,
  },
};
