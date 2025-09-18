import { NextResponse } from "next/server";
import { query } from "@/lib/db";

// GET - Fetch all projects
export async function GET(request: Request) {
  try {
    const result = await query(
      "SELECT * FROM projects ORDER BY created_at DESC"
    );
    return NextResponse.json({ projects: result.rows });
  } catch (error) {
    console.error("Error fetching projects:", error);
    return NextResponse.json(
      { error: "Failed to fetch projects" },
      { status: 500 }
    );
  }
}

// POST - Create a new project
export async function POST(request: Request) {
  try {
    const { name, description, budget } = await request.json();

    const result = await query(
      "INSERT INTO projects (name, description, budget) VALUES ($1, $2, $3) RETURNING *",
      [name, description, budget]
    );

    return NextResponse.json({ project: result.rows[0] }, { status: 201 });
  } catch (error) {
    console.error("Error creating project:", error);
    return NextResponse.json(
      { error: "Failed to create project" },
      { status: 500 }
    );
  }
}
