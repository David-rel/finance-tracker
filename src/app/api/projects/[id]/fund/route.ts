import { NextResponse, NextRequest } from "next/server";
import { query } from "@/lib/db";

export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const projectId = params.id;
    const { amount, bankAccountId, description, date } = await request.json();

    // Start a transaction
    await query("BEGIN");

    try {
      // 1. Verify project exists
      const projectResult = await query(
        "SELECT * FROM projects WHERE id = $1",
        [projectId]
      );

      if (projectResult.rows.length === 0) {
        await query("ROLLBACK");
        return NextResponse.json(
          { error: "Project not found" },
          { status: 404 }
        );
      }

      // 2. Verify bank account exists and has sufficient funds
      const accountResult = await query(
        "SELECT * FROM bank_accounts WHERE id = $1",
        [bankAccountId]
      );

      if (accountResult.rows.length === 0) {
        await query("ROLLBACK");
        return NextResponse.json(
          { error: "Bank account not found" },
          { status: 404 }
        );
      }

      const bankAccount = accountResult.rows[0];
      if (Number(bankAccount.balance) < Number(amount)) {
        await query("ROLLBACK");
        return NextResponse.json(
          { error: "Insufficient funds in bank account" },
          { status: 400 }
        );
      }

      // 3. Update bank account balance (decrease)
      await query(
        "UPDATE bank_accounts SET balance = balance - $1, updated_at = NOW() WHERE id = $2",
        [amount, bankAccountId]
      );

      // 4. Record the transfer as an expense (for tracking)
      const expenseResult = await query(
        "INSERT INTO expenses (amount, description, category, date, project_id) VALUES ($1, $2, $3, $4, $5) RETURNING *",
        [
          amount,
          description || "Project funding",
          "Project Funding",
          date || new Date(),
          projectId,
        ]
      );

      // 5. Commit the transaction
      await query("COMMIT");

      return NextResponse.json({
        success: true,
        message: "Project funded successfully",
        transaction: expenseResult.rows[0],
      });
    } catch (error) {
      // If any error occurs during the transaction, rollback
      await query("ROLLBACK");
      throw error;
    }
  } catch (error) {
    console.error("Error funding project:", error);
    return NextResponse.json(
      { error: "Failed to fund project" },
      { status: 500 }
    );
  }
}
