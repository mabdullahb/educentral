import { Router, type IRouter } from "express";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { createHash } from "crypto";

const router: IRouter = Router();

export const SCHOOL_CLIENTS: Record<string, {
  password: string; schoolName: string; adminName: string;
  email: string; schoolSlug: string;
}> = {
  "admin": {
    password: "admin123",
    schoolName: "Sunrise Academy, Lucknow",
    adminName: "Abdullah Khan",
    email: "admin@sunriseacademy.edu.in",
    schoolSlug: "sunrise-academy",
  },
  "sunrise-academy": {
    password: "admin123",
    schoolName: "Sunrise Academy, Lucknow",
    adminName: "Abdullah Khan",
    email: "admin@sunriseacademy.edu.in",
    schoolSlug: "sunrise-academy",
  },
  "green-valley": {
    password: "green123",
    schoolName: "Green Valley Public School, Delhi",
    adminName: "Fatima Mirza",
    email: "admin@greenvalley.edu.in",
    schoolSlug: "green-valley",
  },
  "islamic-academy": {
    password: "islamic123",
    schoolName: "Islamic Academy, Hyderabad",
    adminName: "Mohammed Saleem",
    email: "admin@islamicacademy.edu.in",
    schoolSlug: "islamic-academy",
  },
};

function makeToken(id: number, role: string, schoolName: string, schoolSlug: string) {
  return Buffer.from(JSON.stringify({ id, role, schoolName, schoolSlug })).toString("base64");
}

function hashPassword(password: string, salt: string) {
  return createHash("sha256").update(password + salt).digest("hex");
}

router.post("/login", async (req, res) => {
  const { username, email, password } = req.body;
  const identifier = (email || username || "").toLowerCase().trim();

  if (!identifier || !password) {
    return res.status(400).json({ error: "Email and password are required" });
  }

  // 1. Check hardcoded demo accounts by username or email
  let client = SCHOOL_CLIENTS[identifier];
  if (!client) {
    client = Object.values(SCHOOL_CLIENTS).find(
      c => c.email.toLowerCase() === identifier
    ) as typeof client;
  }

  if (client && password === client.password) {
    const user = {
      id: 1,
      username: client.schoolSlug,
      name: client.adminName,
      email: client.email,
      role: "admin",
      schoolName: client.schoolName,
      schoolSlug: client.schoolSlug,
    };
    (req.session as any).user = user;
    return res.json({ user, token: makeToken(1, "admin", client.schoolName, client.schoolSlug) });
  }

  // 2. Check DB users by email
  try {
    const [dbUser] = await db.select().from(usersTable).where(eq(usersTable.email, identifier));
    if (dbUser) {
      const hash = hashPassword(password, dbUser.username);
      if (hash === dbUser.password) {
        const schoolSlug = dbUser.schoolSlug || dbUser.username;
        const user = {
          id: dbUser.id,
          username: dbUser.username,
          name: dbUser.name,
          email: dbUser.email || "",
          role: dbUser.role,
          schoolName: dbUser.schoolName || "My School",
          schoolSlug,
        };
        (req.session as any).user = user;
        return res.json({ user, token: makeToken(dbUser.id, dbUser.role, user.schoolName, schoolSlug) });
      }
    }
  } catch {
    // DB lookup failed, fall through
  }

  return res.status(401).json({ error: "Invalid email or password" });
});

router.post("/register", async (req, res) => {
  const { email, password, schoolName, name } = req.body;

  if (!email || !password || !schoolName || !name) {
    return res.status(400).json({ error: "All fields are required" });
  }
  if (password.length < 6) {
    return res.status(400).json({ error: "Password must be at least 6 characters" });
  }

  const normalizedEmail = email.toLowerCase().trim();

  // Check if email belongs to a demo account
  const demoByEmail = Object.values(SCHOOL_CLIENTS).find(
    c => c.email.toLowerCase() === normalizedEmail
  );
  if (demoByEmail) {
    return res.status(409).json({ error: "An account with this email already exists" });
  }

  // Check if email already in DB
  try {
    const [existing] = await db.select().from(usersTable).where(eq(usersTable.email, normalizedEmail));
    if (existing) {
      return res.status(409).json({ error: "An account with this email already exists" });
    }
  } catch {
    // continue
  }

  // Generate unique school slug from school name
  const base = schoolName.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
  const schoolSlug = `${base}-${Math.random().toString(36).slice(2, 6)}`;
  const username = schoolSlug;
  const passwordHash = hashPassword(password, username);

  try {
    const [newUser] = await db.insert(usersTable).values({
      username,
      password: passwordHash,
      name,
      email: normalizedEmail,
      role: "admin",
      schoolName,
      schoolSlug,
    }).returning();

    const user = {
      id: newUser.id,
      username: newUser.username,
      name: newUser.name,
      email: newUser.email || normalizedEmail,
      role: newUser.role,
      schoolName: newUser.schoolName || schoolName,
      schoolSlug,
    };
    (req.session as any).user = user;
    return res.status(201).json({ user, token: makeToken(newUser.id, newUser.role, user.schoolName, schoolSlug) });
  } catch (err: any) {
    return res.status(500).json({ error: "Failed to create account: " + err.message });
  }
});

router.post("/logout", (req, res) => {
  req.session.destroy(() => {});
  res.json({ success: true, message: "Logged out successfully" });
});

router.get("/me", (req, res) => {
  const sessionUser = (req.session as any).user;
  if (sessionUser) return res.json(sessionUser);

  const auth = req.headers.authorization;
  if (auth && auth.startsWith("Bearer ")) {
    try {
      const payload = JSON.parse(Buffer.from(auth.slice(7), "base64").toString());
      const slug = payload.schoolSlug || "sunrise-academy";
      const client = Object.values(SCHOOL_CLIENTS).find(c => c.schoolSlug === slug)
        || SCHOOL_CLIENTS["sunrise-academy"];
      return res.json({
        id: payload.id || 1,
        username: slug,
        name: client.adminName,
        email: client.email,
        role: "admin",
        schoolName: payload.schoolName || client.schoolName,
        schoolSlug: slug,
      });
    } catch {
      return res.status(401).json({ error: "Invalid token" });
    }
  }
  return res.status(401).json({ error: "Not authenticated" });
});

export default router;
