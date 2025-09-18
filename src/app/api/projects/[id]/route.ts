import { NextResponse, NextRequest } from "next/server";
import { query } from "@/lib/db";

// GET - Fetch a specific project with its expenses and incomes
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = params.id;

    // Get project details
    const projectResult = await query("SELECT * FROM projects WHERE id = $1", [
      id,
    ]);

    if (projectResult.rows.length === 0) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    const project = projectResult.rows[0];

    // Get project expenses
    const expensesResult = await query(
      "SELECT * FROM expenses WHERE project_id = $1",
      [id]
    );

    // Get project incomes
    const incomesResult = await query(
      "SELECT * FROM incomes WHERE project_id = $1",
      [id]
    );

    return NextResponse.json({
      project,
      expenses: expensesResult.rows,
      incomes: incomesResult.rows,
    });
  } catch (error) {
    console.error("Error fetching project details:", error);
    return NextResponse.json(
      { error: "Failed to fetch project details" },
      { status: 500 }
    );
  }
}

// PUT - Update a specific project
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = params.id;
    const { name, description, budget } = await request.json();

    const result = await query(
      "UPDATE projects SET name = $1, description = $2, budget = $3 WHERE id = $4 RETURNING *",
      [name, description, budget, id]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json({ project: result.rows[0] });
  } catch (error) {
    console.error("Error updating project:", error);
    return NextResponse.json(
      { error: "Failed to update project" },
      { status: 500 }
    );
  }
}

// DELETE - Remove a specific project
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const id = params.id;

    // First delete associated expenses and incomes
    await query("DELETE FROM expenses WHERE project_id = $1", [id]);
    await query("DELETE FROM incomes WHERE project_id = $1", [id]);

    // Then delete the project
    const result = await query(
      "DELETE FROM projects WHERE id = $1 RETURNING *",
      [id]
    );

    if (result.rows.length === 0) {
      return NextResponse.json({ error: "Project not found" }, { status: 404 });
    }

    return NextResponse.json({ message: "Project deleted successfully" });
  } catch (error) {
    console.error("Error deleting project:", error);
    return NextResponse.json(
      { error: "Failed to delete project" },
      { status: 500 }
    );
  }
}
