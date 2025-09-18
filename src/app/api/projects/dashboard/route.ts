import { NextResponse } from "next/server";
import { query } from "@/lib/db";

// GET - Fetch project funding status for dashboard
export async function GET(request: Request) {
  try {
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
    const totalBudget = projectsWithFunding.reduce(
      (sum, p) => sum + p.budget,
      0
    );
    const totalFunded = projectsWithFunding.reduce(
      (sum, p) => sum + p.currentFunding,
      0
    );
    const overallFundingPercentage =
      totalBudget > 0 ? Math.min(100, (totalFunded / totalBudget) * 100) : 0;

    return NextResponse.json({
      projectsWithFunding,
      groupedProjects,
      stats: {
        totalProjects,
        fundedProjects,
        totalBudget,
        totalFunded,
        overallFundingPercentage,
      },
    });
  } catch (error) {
    console.error("Error fetching project dashboard data:", error);
    return NextResponse.json(
      { error: "Failed to fetch project dashboard data" },
      { status: 500 }
    );
  }
}
