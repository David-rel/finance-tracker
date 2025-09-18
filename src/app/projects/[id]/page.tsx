"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";

interface Project {
  id: number;
  name: string;
  description: string;
  budget: number;
  created_at: string;
}

interface Expense {
  id: number;
  amount: number;
  description: string;
  category: string;
  date: string;
}

interface Income {
  id: number;
  amount: number;
  description: string;
  source: string;
  date: string;
}

interface ProjectPageProps {
  params: {
    id: string;
  };
}

export default function ProjectPage({ params }: ProjectPageProps) {
  const { id } = params;
  const router = useRouter();
  const [project, setProject] = useState<Project | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProjectDetails = async () => {
      try {
        const response = await fetch(`/api/projects/${id}`);

        if (response.status === 404) {
          setError("Project not found. It may have been deleted.");
          router.push("/projects");
          return;
        }

        if (!response.ok) {
          throw new Error("Failed to fetch project details");
        }

        const data = await response.json();

        setProject(data.project);
        setExpenses(data.expenses || []);
        setIncomes(data.incomes || []);
      } catch (err) {
        setError("Failed to load project details");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProjectDetails();
  }, [id]);

  const calculateTotalFunding = () => {
    // Combine both expenses and incomes as direct funding to the project
    const fromExpenses = expenses.reduce(
      (sum, expense) => sum + Number(expense.amount),
      0
    );
    const fromIncomes = incomes.reduce(
      (sum, income) => sum + Number(income.amount),
      0
    );
    return fromExpenses + fromIncomes;
  };

  const handleDelete = async () => {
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

        router.push("/projects");
        router.refresh();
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
          <p className="mt-4 text-gray-600">Loading project details...</p>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
        <p className="font-medium">Error: {error || "Project not found"}</p>
        <p className="mt-2">Please go back and try again.</p>
        <Link
          href="/projects"
          className="mt-4 text-blue-600 hover:text-blue-800 inline-block"
        >
          &larr; Back to projects
        </Link>
      </div>
    );
  }

  const totalFunding = calculateTotalFunding();
  const fundingNeeded = project.budget - totalFunding;
  const fundingPercentage =
    project.budget > 0 ? (totalFunding / project.budget) * 100 : 0;

  return (
    <div>
      <div className="flex justify-between items-center mb-6">
        <div>
          <h1 className="text-2xl font-bold">{project.name}</h1>
          <p className="text-gray-600 mt-1">
            Created on {new Date(project.created_at).toLocaleDateString()}
          </p>
        </div>
        <div className="space-x-2">
          <Link
            href={`/projects/${id}/fund`}
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
          >
            Fund Project
          </Link>
          <Link
            href={`/projects/${id}/edit`}
            className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
          >
            Edit Project
          </Link>
          <button
            onClick={handleDelete}
            className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
          >
            Delete Project
          </button>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg mb-6">
        <div className="px-4 py-5 sm:p-6">
          <h2 className="text-lg font-medium text-gray-900 mb-4">
            Project Details
          </h2>
          <div className="space-y-4">
            <div>
              <h3 className="text-sm font-medium text-black">Description</h3>
              <p className="mt-1 text-black">
                {project.description || "No description"}
              </p>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <div>
                <h3 className="text-sm font-medium text-black">
                  Target Funding
                </h3>
                <p className="mt-1 text-black font-semibold">
                  ${Number(project.budget).toFixed(2)}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-black">
                  Current Funding
                </h3>
                <p className="mt-1 text-blue-600 font-semibold">
                  ${Number(totalFunding).toFixed(2)}
                </p>
              </div>
              <div>
                <h3 className="text-sm font-medium text-black">Still Needed</h3>
                <p
                  className={`mt-1 font-semibold ${
                    fundingNeeded <= 0 ? "text-green-600" : "text-red-600"
                  }`}
                >
                  ${Number(Math.max(0, fundingNeeded)).toFixed(2)}
                </p>
              </div>
            </div>

            {project.budget > 0 && (
              <div>
                <h3 className="text-sm font-medium text-black mb-1">
                  Funding Progress
                </h3>
                <div className="w-full bg-gray-200 rounded-full h-2.5">
                  <div
                    className={`h-2.5 rounded-full ${
                      fundingPercentage >= 100
                        ? "bg-green-600"
                        : fundingPercentage >= 75
                        ? "bg-blue-600"
                        : fundingPercentage >= 50
                        ? "bg-yellow-400"
                        : "bg-red-600"
                    }`}
                    style={{ width: `${Math.min(100, fundingPercentage)}%` }}
                  ></div>
                </div>
                <p className="mt-1 text-xs text-black text-right">
                  {fundingPercentage.toFixed(1)}% funded
                </p>
              </div>
            )}
          </div>
        </div>
      </div>

      <div className="bg-white shadow rounded-lg">
        <div className="px-4 py-5 sm:p-6">
          <div className="flex justify-between items-center mb-4">
            <h2 className="text-lg font-medium text-black">
              Project Funding History
            </h2>
            <Link
              href={`/projects/${id}/fund`}
              className="text-sm text-green-600 hover:text-green-800"
            >
              + Add Funds
            </Link>
          </div>

          {expenses.length === 0 ? (
            <p className="text-black">
              No funding transactions yet. Click "Fund Project" to add funds.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full divide-y divide-gray-200">
                <thead className="bg-gray-50">
                  <tr>
                    <th
                      scope="col"
                      className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Description
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Date
                    </th>
                    <th
                      scope="col"
                      className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                    >
                      Amount
                    </th>
                  </tr>
                </thead>
                <tbody className="bg-white divide-y divide-gray-200">
                  {expenses.map((expense) => (
                    <tr key={expense.id} className="hover:bg-gray-50">
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-900">
                        {expense.description || "Project funding"}
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                        {new Date(expense.date).toLocaleDateString()}
                      </td>
                      <td className="px-4 py-2 whitespace-nowrap text-sm text-right text-blue-600 font-medium">
                        ${Number(expense.amount).toFixed(2)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="bg-gray-50">
                  <tr>
                    <th
                      scope="row"
                      colSpan={2}
                      className="px-4 py-2 text-sm font-medium text-black text-right"
                    >
                      Total Funding:
                    </th>
                    <td className="px-4 py-2 whitespace-nowrap text-sm text-right font-medium text-blue-600">
                      ${Number(totalFunding).toFixed(2)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          )}
        </div>
      </div>

      <div className="mt-6">
        <Link href="/projects" className="text-blue-600 hover:text-blue-800">
          &larr; Back to all projects
        </Link>
      </div>
    </div>
  );
}
