import { NextResponse } from "next/server";
import { query } from "@/lib/db";

// GET - Fetch all incomes
export async function GET(request: Request) {
  try {
    const { searchParams } = new URL(request.url);
    const projectId = searchParams.get("projectId");

    let result;
    if (projectId) {
      result = await query(
        "SELECT * FROM incomes WHERE project_id = $1 ORDER BY date DESC",
        [projectId]
      );
    } else {
      result = await query("SELECT * FROM incomes ORDER BY date DESC");
    }

    return NextResponse.json({ incomes: result.rows });
  } catch (error) {
    console.error("Error fetching incomes:", error);
    return NextResponse.json(
      { error: "Failed to fetch incomes" },
      { status: 500 }
    );
  }
}

// POST - Create a new income
export async function POST(request: Request) {
  try {
    const { amount, description, source, date, projectId } =
      await request.json();

    const result = await query(
      "INSERT INTO incomes (amount, description, source, date, project_id) VALUES ($1, $2, $3, $4, $5) RETURNING *",
      [amount, description, source, date || new Date(), projectId || null]
    );

    return NextResponse.json({ income: result.rows[0] }, { status: 201 });
  } catch (error) {
    console.error("Error creating income:", error);
    return NextResponse.json(
      { error: "Failed to create income" },
      { status: 500 }
    );
  }
}
