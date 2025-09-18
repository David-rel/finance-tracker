"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";

interface Expense {
  id: number;
  amount: number;
  description: string;
  category: string;
  date: string;
  project_id: number;
}

interface Project {
  id: number;
  name: string;
  description: string;
  budget: number;
  created_at: string;
  currentFunding?: number;
}

export default function ProjectsPage() {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await fetch("/api/projects");
        if (!response.ok) {
          throw new Error("Failed to fetch projects");
        }
        const data = await response.json();

        // Fetch funding data for each project
        const projectsWithFunding = await Promise.all(
          (data.projects || []).map(async (project: Project) => {
            try {
              // For each project, fetch its expenses to calculate funding
              const expResponse = await fetch(
                `/api/expenses?projectId=${project.id}`
              );
              if (expResponse.ok) {
                const expData = await expResponse.json();
                const projectFunding =
                  expData.expenses?.reduce(
                    (sum: number, expense: Expense) =>
                      sum + Number(expense.amount),
                    0
                  ) || 0;
                return { ...project, currentFunding: projectFunding };
              }
              return { ...project, currentFunding: 0 };
            } catch (error) {
              console.error(
                `Error fetching funding for project ${project.id}:`,
                error
              );
              return { ...project, currentFunding: 0 };
            }
          })
        );

        setProjects(projectsWithFunding || []);
      } catch (err) {
        setError("Failed to load projects");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProjects();
  }, []);

  const handleDelete = async (id: number) => {
    if (
      window.confirm(
        "Are you sure you want to delete this project? This will also delete all associated expenses and incomes."
      )
    ) {
      try {
        const response = await fetch(`/api/projects/${id}`, {
          method: "DELETE",
        });

        if (!response.ok) {
          throw new Error("Failed to delete project");
        }

        // Remove the deleted project from the state
        setProjects((prevProjects) =>
          prevProjects.filter((project) => project.id !== id)
        );
      } catch (error) {
        console.error("Error deleting project:", error);
        alert("Failed to delete project");
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading projects...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
        <p className="font-medium">Error: {error}</p>
        <p className="mt-2">Please refresh the page or try again later.</p>
      </div>
    );
  }

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-black">Projects</h1>
        <Link
          href="/projects/new"
          className="px-4 py-2 bg-purple-600 text-white rounded-md hover:bg-purple-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-purple-500"
        >
          Create New Project
        </Link>
      </div>

      {projects.length === 0 ? (
        <div className="bg-white shadow overflow-hidden sm:rounded-lg p-6 text-center">
          <p className="text-black">
            No projects found. Create a new project to get started.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {projects.map((project) => {
            // Calculate funding progress using the data we fetched
            const totalFunding = project.currentFunding || 0;
            const fundingPercentage =
              project.budget > 0
                ? Math.min(100, (totalFunding / project.budget) * 100)
                : 0;

            // Determine styling based on funding status
            let cardClass = "bg-white border-gray-200";
            let statusBadge = null;

            if (fundingPercentage >= 100) {
              // Fully funded projects get green highlights
              cardClass = "bg-green-50 border-green-200";
              statusBadge = (
                <span className="absolute top-4 right-4 px-2 py-1 text-xs font-bold rounded-full bg-green-100 text-green-800">
                  FUNDED
                </span>
              );
            } else if (fundingPercentage >= 75) {
              // Almost funded projects get blue highlights
              cardClass = "bg-blue-50 border-blue-200";
              statusBadge = (
                <span className="absolute top-4 right-4 px-2 py-1 text-xs font-bold rounded-full bg-blue-100 text-blue-800">
                  {fundingPercentage.toFixed(0)}%
                </span>
              );
            }

            return (
              <div
                key={project.id}
                className={`${cardClass} rounded-lg border shadow-sm overflow-hidden relative`}
              >
                {statusBadge}
                <div className="p-5">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {project.name}
                  </h3>
                  <p className="mt-1 text-sm text-gray-600 line-clamp-2">
                    {project.description || "No description"}
                  </p>
                  <div className="mt-4 flex items-center justify-between">
                    <span className="text-sm font-medium text-black">
                      Budget Allocation: $
                      {project.budget
                        ? Number(project.budget).toFixed(2)
                        : "0.00"}
                    </span>
                    <span className="text-xs text-gray-500">
                      {new Date(project.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  {project.budget > 0 && (
                    <div className="mt-2">
                      <div className="w-full bg-gray-200 rounded-full h-1.5 mt-1">
                        <div
                          className={`h-1.5 rounded-full ${
                            fundingPercentage >= 100
                              ? "bg-green-500"
                              : fundingPercentage >= 75
                              ? "bg-blue-500"
                              : fundingPercentage >= 50
                              ? "bg-yellow-500"
                              : "bg-gray-500"
                          }`}
                          style={{ width: `${fundingPercentage}%` }}
                        ></div>
                      </div>
                    </div>
                  )}
                </div>
                <div className="bg-gray-50 px-5 py-3 flex justify-between">
                  <Link
                    href={`/projects/${project.id}`}
                    className="text-sm font-medium text-blue-600 hover:text-blue-800"
                  >
                    View Details
                  </Link>
                  <div>
                    <Link
                      href={`/projects/${project.id}/fund`}
                      className="text-sm font-medium text-green-600 hover:text-green-800 mr-4"
                    >
                      Fund
                    </Link>
                    <Link
                      href={`/projects/${project.id}/edit`}
                      className="text-sm font-medium text-blue-600 hover:text-blue-800 mr-4"
                    >
                      Edit
                    </Link>
                    <button
                      onClick={() => handleDelete(project.id)}
                      className="text-sm font-medium text-red-600 hover:text-red-800"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
