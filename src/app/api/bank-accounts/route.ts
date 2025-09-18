import { NextResponse } from "next/server";
import { query } from "@/lib/db";

// GET - Fetch all bank accounts
export async function GET(request: Request) {
  try {
    const result = await query(
      "SELECT * FROM bank_accounts ORDER BY created_at DESC"
    );
    return NextResponse.json({ bankAccounts: result.rows });
  } catch (error) {
    console.error("Error fetching bank accounts:", error);
    return NextResponse.json(
      { error: "Failed to fetch bank accounts" },
      { status: 500 }
    );
  }
}

// POST - Create a new bank account
export async function POST(request: Request) {
  try {
    const { name, balance } = await request.json();

    const result = await query(
      "INSERT INTO bank_accounts (name, balance) VALUES ($1, $2) RETURNING *",
      [name, balance || 0]
    );

    return NextResponse.json({ bankAccount: result.rows[0] }, { status: 201 });
  } catch (error) {
    console.error("Error creating bank account:", error);
    return NextResponse.json(
      { error: "Failed to create bank account" },
      { status: 500 }
    );
  }
}
