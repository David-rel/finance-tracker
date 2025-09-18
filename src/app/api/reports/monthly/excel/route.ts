import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import * as XLSX from "xlsx";

// GET - Generate Excel report for monthly data
export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const month = url.searchParams.get("month") || new Date().getMonth() + 1; // Current month if not specified
    const year = url.searchParams.get("year") || new Date().getFullYear(); // Current year if not specified

    // Convert to numbers
    const monthNum = Number(month);
    const yearNum = Number(year);

    // Validate month and year
    if (isNaN(monthNum) || monthNum < 1 || monthNum > 12 || isNaN(yearNum)) {
      return NextResponse.json(
        { error: "Invalid month or year" },
        { status: 400 }
      );
    }

    // Calculate start and end dates for the month
    const startDate = new Date(yearNum, monthNum - 1, 1)
      .toISOString()
      .split("T")[0];
    const endDate = new Date(yearNum, monthNum, 0).toISOString().split("T")[0];

    // Get expenses for the month (excluding project funding)
    const expensesResult = await query(
      "SELECT * FROM expenses WHERE date >= $1 AND date <= $2 AND category != 'Project Funding' ORDER BY date",
      [startDate, endDate]
    );

    // Get project funding for the month
    const projectFundingResult = await query(
      `SELECT 
        e.id,
        e.amount,
        e.description,
        e.date,
        p.name as project_name
      FROM expenses e
      JOIN projects p ON e.project_id = p.id
      WHERE e.date >= $1 AND e.date <= $2 AND e.category = 'Project Funding'
      ORDER BY e.date`,
      [startDate, endDate]
    );

    // Get incomes for the month
    const incomesResult = await query(
      "SELECT * FROM incomes WHERE date >= $1 AND date <= $2 ORDER BY date",
      [startDate, endDate]
    );

    // Get expenses by category
    const expensesByCategoryResult = await query(
      `SELECT 
        category, 
        SUM(amount) as total_amount,
        COUNT(*) as transaction_count
      FROM expenses 
      WHERE date >= $1 AND date <= $2 AND category != 'Project Funding'
      GROUP BY category 
      ORDER BY total_amount DESC`,
      [startDate, endDate]
    );

    // Get incomes by source
    const incomesBySourceResult = await query(
      `SELECT 
        source, 
        SUM(amount) as total_amount,
        COUNT(*) as transaction_count
      FROM incomes 
      WHERE date >= $1 AND date <= $2
      GROUP BY source 
      ORDER BY total_amount DESC`,
      [startDate, endDate]
    );

    // Calculate totals
    const totalExpenses = expensesResult.rows.reduce(
      (sum, expense) => sum + Number(expense.amount),
      0
    );

    const totalProjectFunding = projectFundingResult.rows.reduce(
      (sum, funding) => sum + Number(funding.amount),
      0
    );

    const totalIncome = incomesResult.rows.reduce(
      (sum, income) => sum + Number(income.amount),
      0
    );

    const netCashFlow = totalIncome - totalExpenses;

    // Format data for Excel
    const expenses = expensesResult.rows.map((expense) => ({
      Date: formatDate(expense.date),
      Description: expense.description,
      Category: expense.category,
      Amount: Number(expense.amount).toFixed(2),
    }));

    const projectFunding = projectFundingResult.rows.map((funding) => ({
      Date: formatDate(funding.date),
      Description: funding.description,
      Project: funding.project_name,
      Amount: Number(funding.amount).toFixed(2),
    }));

    const incomes = incomesResult.rows.map((income) => ({
      Date: formatDate(income.date),
      Description: income.description,
      Source: income.source,
      Amount: Number(income.amount).toFixed(2),
    }));

    const expensesByCategory = expensesByCategoryResult.rows.map(
      (category) => ({
        Category: category.category,
        "Transaction Count": category.transaction_count,
        "Total Amount": Number(category.total_amount).toFixed(2),
      })
    );

    const incomesBySource = incomesBySourceResult.rows.map((source) => ({
      Source: source.source,
      "Transaction Count": source.transaction_count,
      "Total Amount": Number(source.total_amount).toFixed(2),
    }));

    const summary = [
      { Item: "Total Income", Amount: totalIncome.toFixed(2) },
      { Item: "Total Expenses", Amount: totalExpenses.toFixed(2) },
      { Item: "Total Project Funding", Amount: totalProjectFunding.toFixed(2) },
      { Item: "Net Cash Flow", Amount: netCashFlow.toFixed(2) },
    ];

    // Create workbook
    const wb = XLSX.utils.book_new();

    // Add worksheets
    const summaryWS = XLSX.utils.json_to_sheet(summary);
    XLSX.utils.book_append_sheet(wb, summaryWS, "Summary");

    const expensesWS = XLSX.utils.json_to_sheet(expenses);
    XLSX.utils.book_append_sheet(wb, expensesWS, "Expenses");

    const projectFundingWS = XLSX.utils.json_to_sheet(projectFunding);
    XLSX.utils.book_append_sheet(wb, projectFundingWS, "Project Funding");

    const incomesWS = XLSX.utils.json_to_sheet(incomes);
    XLSX.utils.book_append_sheet(wb, incomesWS, "Income");

    const expensesByCategoryWS = XLSX.utils.json_to_sheet(expensesByCategory);
    XLSX.utils.book_append_sheet(
      wb,
      expensesByCategoryWS,
      "Expenses by Category"
    );

    const incomesBySourceWS = XLSX.utils.json_to_sheet(incomesBySource);
    XLSX.utils.book_append_sheet(wb, incomesBySourceWS, "Income by Source");

    // Generate Excel file
    const excelBuffer = XLSX.write(wb, { bookType: "xlsx", type: "buffer" });

    // Return Excel file
    return new Response(excelBuffer, {
      headers: {
        "Content-Type":
          "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
        "Content-Disposition": `attachment; filename="Financial_Report_${year}_${month}.xlsx"`,
      },
    });
  } catch (error) {
    console.error("Error generating Excel report:", error);
    return NextResponse.json(
      { error: "Failed to generate Excel report" },
      { status: 500 }
    );
  }
}

function formatDate(dateStr: string): string {
  const date = new Date(dateStr);
  return date.toLocaleDateString();
}
