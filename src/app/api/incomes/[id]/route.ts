import { NextResponse, NextRequest } from "next/server";
import { query } from "@/lib/db";

// GET - Fetch a specific income
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = params.id;
    const result = await query("SELECT * FROM incomes WHERE id = $1", [id]);

    if (result.rows.length === 0) {
      return NextResponse.json({ error: "Income not found" }, { status: 404 });
    }

    return NextResponse.json({ income: result.rows[0] });
  } catch (error) {
    console.error("Error fetching income:", error);
    return NextResponse.json(
      { error: "Failed to fetch income" },
      { status: 500 }
    );
  }
}

// PUT - Update a specific income
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = params.id;
    const { amount, description, source, date, projectId } =
      await request.json();

    const result = await query(
      "UPDATE incomes SET amount = $1, description = $2, source = $3, date = $4, project_id = $5 WHERE id = $6 RETURNING *",
      [amount, description, source, date || new Date(), projectId || null, id]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ error: "Income not found" }, { status: 404 });
    }

    return NextResponse.json({ income: result.rows[0] });
  } catch (error) {
    console.error("Error updating income:", error);
    return NextResponse.json(
      { error: "Failed to update income" },
      { status: 500 }
    );
  }
}

// DELETE - Remove a specific income
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = params.id;
    const result = await query(
      "DELETE FROM incomes WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ error: "Income not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Income deleted successfully" });
  } catch (error) {
    console.error("Error deleting income:", error);
    return NextResponse.json(
      { error: "Failed to delete income" },
      { status: 500 }
    );
  }
}
