import { NextResponse } from "next/server";
import { query } from "@/lib/db";

// GET - Generate monthly report data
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

    // Get expenses for the month
    const expensesResult = await query(
      "SELECT * FROM expenses WHERE date >= $1 AND date <= $2 ORDER BY date",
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

    // Get project funding for the month
    const projectFundingResult = await query(
      `SELECT 
        p.name as project_name,
        e.amount,
        e.date,
        e.description
      FROM expenses e
      JOIN projects p ON e.project_id = p.id
      WHERE e.date >= $1 AND e.date <= $2 AND e.category = 'Project Funding'
      ORDER BY e.date`,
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
    const totalExpenses = expensesResult.rows
      .filter((expense) => expense.category !== "Project Funding")
      .reduce((sum, expense) => sum + Number(expense.amount), 0);

    const totalProjectFunding = expensesResult.rows
      .filter((expense) => expense.category === "Project Funding")
      .reduce((sum, expense) => sum + Number(expense.amount), 0);

    const totalIncome = incomesResult.rows.reduce(
      (sum, income) => sum + Number(income.amount),
      0
    );

    // Calculate daily totals for chart data
    const dailyData = await generateDailyData(
      startDate,
      endDate,
      yearNum,
      monthNum
    );

    return NextResponse.json({
      month: monthNum,
      year: yearNum,
      startDate,
      endDate,
      expenses: expensesResult.rows,
      incomes: incomesResult.rows,
      expensesByCategory: expensesByCategoryResult.rows,
      incomesBySource: incomesBySourceResult.rows,
      projectFunding: projectFundingResult.rows,
      summary: {
        totalExpenses,
        totalProjectFunding,
        totalIncome,
        netCashFlow: totalIncome - totalExpenses,
      },
      dailyData,
    });
  } catch (error) {
    console.error("Error generating monthly report:", error);
    return NextResponse.json(
      { error: "Failed to generate monthly report" },
      { status: 500 }
    );
  }
}

async function generateDailyData(
  startDate: string,
  endDate: string,
  year: number,
  month: number
) {
  // Get number of days in the month
  const daysInMonth = new Date(year, month, 0).getDate();

  // Initialize daily data array
  const dailyData = Array.from({ length: daysInMonth }, (_, i) => {
    const day = i + 1;
    return {
      date: `${year}-${month.toString().padStart(2, "0")}-${day
        .toString()
        .padStart(2, "0")}`,
      expenses: 0,
      income: 0,
      projectFunding: 0,
    };
  });

  // Get daily expense totals
  const dailyExpensesResult = await query(
    `SELECT 
      date, 
      category,
      SUM(amount) as total_amount
    FROM expenses 
    WHERE date >= $1 AND date <= $2
    GROUP BY date, category
    ORDER BY date`,
    [startDate, endDate]
  );

  // Get daily income totals
  const dailyIncomesResult = await query(
    `SELECT 
      date, 
      SUM(amount) as total_amount
    FROM incomes 
    WHERE date >= $1 AND date <= $2
    GROUP BY date
    ORDER BY date`,
    [startDate, endDate]
  );

  // Fill in the daily data
  dailyExpensesResult.rows.forEach((row) => {
    const dayIndex = new Date(row.date).getDate() - 1;
    if (row.category === "Project Funding") {
      dailyData[dayIndex].projectFunding += Number(row.total_amount);
    } else {
      dailyData[dayIndex].expenses += Number(row.total_amount);
    }
  });

  dailyIncomesResult.rows.forEach((row) => {
    const dayIndex = new Date(row.date).getDate() - 1;
    dailyData[dayIndex].income += Number(row.total_amount);
  });

  return dailyData;
}
