import { NextResponse } from "next/server";
import { query } from "@/lib/db";

// GET - Fetch all expenses
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get("projectId");

    let result;
    if (projectId) {
      result = await query(
        "SELECT * FROM expenses WHERE project_id = $1 ORDER BY date DESC",
        [projectId]
      );
    } else {
      // Exclude project funding expenses
      result = await query(
        "SELECT * FROM expenses WHERE category != 'Project Funding' ORDER BY date DESC"
      );
    }

    return NextResponse.json({ expenses: result.rows });
  } catch (error) {
    console.error("Error fetching expenses:", error);
    return NextResponse.json(
      { error: "Failed to fetch expenses" },
      { status: 500 }
    );
  }
}

// POST - Create a new expense
export async function POST(request: Request) {
  try {
    const { amount, description, category, date, projectId } =
      await request.json();

    const result = await query(
      "INSERT INTO expenses (amount, description, category, date, project_id) VALUES ($1, $2, $3, $4, $5) RETURNING *",
      [amount, description, category, date || new Date(), projectId || null]
    );

    return NextResponse.json({ expense: result.rows[0] }, { status: 201 });
  } catch (error) {
    console.error("Error creating expense:", error);
    return NextResponse.json(
      { error: "Failed to create expense" },
      { status: 500 }
    );
  }
}
