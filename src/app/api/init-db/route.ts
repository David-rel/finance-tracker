import { NextResponse } from "next/server";
import { initDb } from "@/lib/db";

// POST - Initialize database tables
export async function POST(request: Request) {
  try {
    await initDb();
    return NextResponse.json({ message: "Database initialized successfully" });
  } catch (error) {
    console.error("Error initializing database:", error);
    return NextResponse.json(
      { error: "Failed to initialize database" },
      { status: 500 }
    );
  }
}
