import { NextResponse } from "next/server";
import { query } from "@/lib/db";

// GET - Fetch summary data for dashboard
export async function GET(request: Request) {
  try {
    // Get total expenses (excluding project funding expenses)
    const expensesResult = await query(
      "SELECT SUM(amount) as total_expenses FROM expenses WHERE category != 'Project Funding'"
    );
    const totalExpenses = expensesResult.rows[0]?.total_expenses || 0;

    // Get total incomes
    const incomesResult = await query(
      "SELECT SUM(amount) as total_incomes FROM incomes"
    );
    const totalIncomes = incomesResult.rows[0]?.total_incomes || 0;

    // Get bank account balances
    const bankAccountsResult = await query(
      "SELECT SUM(balance) as total_balance FROM bank_accounts"
    );
    const totalBalance = bankAccountsResult.rows[0]?.total_balance || 0;

    // Get recent transactions (both expenses and incomes)
    const recentExpensesResult = await query(
      "SELECT id, amount, description, category as source_category, date, created_at, CASE WHEN category = 'Project Funding' THEN 'project_funding' ELSE 'expense' END as type FROM expenses ORDER BY created_at DESC LIMIT 10"
    );

    const recentIncomesResult = await query(
      "SELECT id, amount, description, source as source_category, date, created_at, 'income' as type FROM incomes ORDER BY created_at DESC LIMIT 10"
    );

    // Combine and sort transactions by created_at timestamp (most recent first)
    const recentTransactions = [
      ...recentExpensesResult.rows,
      ...recentIncomesResult.rows,
    ]
      .sort(
        (a, b) =>
          new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      )
      .slice(0, 5);

    // Get project count
    const projectsResult = await query(
      "SELECT COUNT(*) as project_count FROM projects"
    );
    const projectCount = projectsResult.rows[0]?.project_count || 0;

    // Get project funding data for dashboard
    const projectsWithFundingResult = await getProjectFundingData();

    // Calculate funding metrics
    const fundedProjectCount =
      projectsWithFundingResult.groupedProjects.funded.length;
    const totalProjectBudget = projectsWithFundingResult.stats.totalBudget;
    const totalProjectFunding = projectsWithFundingResult.stats.totalFunded;
    const projectFundingPercentage =
      projectsWithFundingResult.stats.overallFundingPercentage;

    // Get top projects by funding percentage
    const topProjects = projectsWithFundingResult.projectsWithFunding
      .sort((a, b) => b.fundingPercentage - a.fundingPercentage)
      .slice(0, 3);

    // Calculate true net balance including bank account balances
    const netBalance =
      Number(totalBalance) + (Number(totalIncomes) - Number(totalExpenses));

    return NextResponse.json({
      totalExpenses,
      totalIncomes,
      netBalance,
      bankBalance: totalBalance,
      recentTransactions,
      projectCount,
      fundedProjectCount,
      totalProjectBudget,
      totalProjectFunding,
      projectFundingPercentage,
      topProjects,
      projectGroups: projectsWithFundingResult.groupedProjects,
    });
  } catch (error) {
    console.error("Error fetching dashboard data:", error);
    return NextResponse.json(
      { error: "Failed to fetch dashboard data" },
      { status: 500 }
    );
  }
}

async function getProjectFundingData() {
  // Get all projects
  const projectsResult = await query("SELECT * FROM projects");
  const projects = projectsResult.rows;

  // For each project, calculate its funding status
  const projectsWithFunding = await Promise.all(
    projects.map(async (project) => {
      // Get project expenses (direct funding)
      const expensesResult = await query(
        "SELECT SUM(amount) as total_funding FROM expenses WHERE project_id = $1",
        [project.id]
      );

      const totalFunding = Number(expensesResult.rows[0]?.total_funding) || 0;
      const fundingPercentage =
        project.budget > 0
          ? Math.min(100, (totalFunding / project.budget) * 100)
          : 0;

      // Determine funding status
      let status = "not_started";
      if (fundingPercentage >= 100) {
        status = "funded";
      } else if (fundingPercentage >= 75) {
        status = "almost_funded";
      } else if (fundingPercentage > 0) {
        status = "in_progress";
      }

      return {
        id: project.id,
        name: project.name,
        budget: Number(project.budget),
        currentFunding: totalFunding,
        fundingPercentage,
        status,
      };
    })
  );

  // Group projects by funding status
  const groupedProjects = {
    funded: projectsWithFunding.filter((p) => p.status === "funded"),
    almostFunded: projectsWithFunding.filter(
      (p) => p.status === "almost_funded"
    ),
    inProgress: projectsWithFunding.filter((p) => p.status === "in_progress"),
    notStarted: projectsWithFunding.filter((p) => p.status === "not_started"),
  };

  // Get overall stats
  const totalProjects = projects.length;
  const fundedProjects = groupedProjects.funded.length;
  const totalBudget = projectsWithFunding.reduce((sum, p) => sum + p.budget, 0);
  const totalFunded = projectsWithFunding.reduce(
    (sum, p) => sum + p.currentFunding,
    0
  );
  const overallFundingPercentage =
    totalBudget > 0 ? Math.min(100, (totalFunded / totalBudget) * 100) : 0;

  return {
    projectsWithFunding,
    groupedProjects,
    stats: {
      totalProjects,
      fundedProjects,
      totalBudget,
      totalFunded,
      overallFundingPercentage,
    },
  };
}
