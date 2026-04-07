import { NextRequest, NextResponse } from "next/server";
import fs from "fs/promises";
import path from "path";

// Vercel Serverless: use /tmp for writable storage
// Local dev: use project-local data/ directory
const LEADS_FILE =
  process.env.NODE_ENV === "production"
    ? "/tmp/leads.json"
    : path.join(process.cwd(), "data", "leads.json");

interface Lead {
  name: string;
  email: string;
  role: "photographer" | "client" | "developer";
  message?: string;
  timestamp: string;
}

async function readLeads(): Promise<Lead[]> {
  try {
    const raw = await fs.readFile(LEADS_FILE, "utf-8");
    return JSON.parse(raw);
  } catch {
    return [];
  }
}

async function writeLeads(leads: Lead[]): Promise<void> {
  const dir = path.dirname(LEADS_FILE);
  await fs.mkdir(dir, { recursive: true });
  await fs.writeFile(LEADS_FILE, JSON.stringify(leads, null, 2), "utf-8");
}

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { name, email, role, message } = body;

    // Validate required fields
    if (!name || !email || !role) {
      return NextResponse.json(
        { error: "name, email, and role are required" },
        { status: 400 }
      );
    }

    // Validate email format
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        { error: "Invalid email format" },
        { status: 400 }
      );
    }

    // Validate role
    const validRoles = ["photographer", "client", "developer"];
    if (!validRoles.includes(role)) {
      return NextResponse.json(
        { error: "Role must be photographer, client, or developer" },
        { status: 400 }
      );
    }

    // Sanitize inputs
    const sanitizedName = String(name).trim().slice(0, 255);
    const sanitizedEmail = String(email).trim().toLowerCase().slice(0, 255);
    const sanitizedMessage = message
      ? String(message).trim().slice(0, 1000)
      : undefined;

    // Read existing leads
    const leads = await readLeads();

    // Check for duplicate email
    if (leads.some((l) => l.email === sanitizedEmail)) {
      return NextResponse.json(
        { error: "This email is already registered for early access" },
        { status: 409 }
      );
    }

    // Add new lead
    const newLead: Lead = {
      name: sanitizedName,
      email: sanitizedEmail,
      role: role as Lead["role"],
      message: sanitizedMessage,
      timestamp: new Date().toISOString(),
    };

    leads.push(newLead);
    await writeLeads(leads);

    return NextResponse.json(
      { success: true, message: "You're on the early access list!" },
      { status: 201 }
    );
  } catch {
    return NextResponse.json(
      { error: "Something went wrong. Please try again later." },
      { status: 500 }
    );
  }
}

export async function GET() {
  try {
    const leads = await readLeads();
    return NextResponse.json({ count: leads.length });
  } catch {
    return NextResponse.json({ count: 0 });
  }
}
