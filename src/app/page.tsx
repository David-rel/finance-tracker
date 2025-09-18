"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import DashboardCard from "@/components/DashboardCard";
import TransactionItem from "@/components/TransactionItem";
import QuickAddExpense from "@/components/QuickAddExpense";

interface DashboardData {
  totalExpenses: number;
  totalIncomes: number;
  netBalance: number;
  bankBalance: number;
  recentTransactions: any[];
  projectCount: number;
  fundedProjectCount?: number;
  totalProjectBudget?: number;
  totalProjectFunding?: number;
  projectFundingPercentage?: number;
  topProjects?: Array<{
    id: number;
    name: string;
    budget: number;
    currentFunding: number;
    fundingPercentage: number;
    status: string;
  }>;
}

export default function Home() {
  const [dashboardData, setDashboardData] = useState<DashboardData | null>(
    null
  );
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const initializeDatabase = async () => {
      try {
        // Initialize database tables
        await fetch("/api/init-db", { method: "POST" });

        // Fetch dashboard data
        const response = await fetch("/api/dashboard");
        if (!response.ok) {
          throw new Error("Failed to fetch dashboard data");
        }
        const data = await response.json();
        setDashboardData(data);
      } catch (err) {
        setError("Failed to load dashboard data");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    initializeDatabase();
  }, []);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-black">Loading dashboard data...</p>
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
      <QuickAddExpense />
      <h1 className="text-2xl font-bold mb-6 text-black">
        Financial Dashboard
      </h1>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        <DashboardCard
          title="Bank Balance"
          value={`$${
            dashboardData?.bankBalance
              ? Number(dashboardData.bankBalance).toFixed(2)
              : "0.00"
          }`}
          color="blue"
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M3 6l3 1m0 0l-3 9a5.002 5.002 0 006.001 0M6 7l3 9M6 7l6-2m6 2l3-1m-3 1l-3 9a5.002 5.002 0 006.001 0M18 7l3 9m-3-9l-6-2m0-2v2m0 16V5m0 16H9m3 0h3"
              />
            </svg>
          }
        />
        <DashboardCard
          title="Total Income"
          value={`$${
            dashboardData?.totalIncomes
              ? Number(dashboardData.totalIncomes).toFixed(2)
              : "0.00"
          }`}
          color="green"
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M12 6v6m0 0v6m0-6h6m-6 0H6"
              />
            </svg>
          }
        />
        <DashboardCard
          title="Total Expenses"
          value={`$${
            dashboardData?.totalExpenses
              ? Number(dashboardData.totalExpenses).toFixed(2)
              : "0.00"
          }`}
          color="red"
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M20 12H4"
              />
            </svg>
          }
        />
        <DashboardCard
          title="Net Balance (Total)"
          value={`$${
            dashboardData?.netBalance
              ? Number(dashboardData.netBalance).toFixed(2)
              : "0.00"
          }`}
          color={
            dashboardData && dashboardData.netBalance >= 0 ? "green" : "red"
          }
          icon={
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-6 w-6"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M9 7h6m0 10v-3m-3 3h.01M9 17h.01M9 14h.01M12 14h.01M15 11h.01M12 11h.01M9 11h.01M7 21h10a2 2 0 002-2V5a2 2 0 00-2-2H7a2 2 0 00-2 2v14a2 2 0 002 2z"
              />
            </svg>
          }
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-8">
        {/* Recent Transactions */}
        <div className="lg:col-span-2 bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h2 className="text-lg font-medium text-black mb-4">
              Recent Transactions
            </h2>
            <div className="space-y-1">
              {dashboardData?.recentTransactions &&
              dashboardData.recentTransactions.length > 0 ? (
                dashboardData.recentTransactions.map((transaction) => (
                  <TransactionItem
                    key={`${transaction.type}-${transaction.id}`}
                    transaction={transaction}
                  />
                ))
              ) : (
                <p className="text-black py-4">No recent transactions</p>
              )}
            </div>
          </div>
          <div className="bg-gray-50 px-4 py-4 sm:px-6 rounded-b-lg">
            <div className="text-sm">
              <Link
                href="/expenses"
                className="font-medium text-blue-600 hover:text-blue-500"
              >
                View all transactions <span aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white shadow rounded-lg">
          <div className="px-4 py-5 sm:p-6">
            <h2 className="text-lg font-medium text-black mb-4">
              Quick Actions
            </h2>
            <div className="space-y-3">
              <Link
                href="/expenses/new"
                className="block w-full px-4 py-2 bg-blue-100 text-blue-700 rounded-md font-medium hover:bg-blue-200 transition"
              >
                + Add New Expense
              </Link>
              <Link
                href="/income/new"
                className="block w-full px-4 py-2 bg-green-100 text-green-700 rounded-md font-medium hover:bg-green-200 transition"
              >
                + Add New Income
              </Link>
              <Link
                href="/projects/new"
                className="block w-full px-4 py-2 bg-purple-100 text-purple-700 rounded-md font-medium hover:bg-purple-200 transition"
              >
                + Create New Project
              </Link>
              <Link
                href="/accounts/new"
                className="block w-full px-4 py-2 bg-yellow-100 text-yellow-700 rounded-md font-medium hover:bg-yellow-200 transition"
              >
                + Add Bank Account
              </Link>
            </div>
          </div>
          <div className="bg-gray-50 px-4 py-4 sm:px-6 rounded-b-lg">
            <div className="text-sm">
              <Link
                href="/projects"
                className="font-medium text-blue-600 hover:text-blue-500"
              >
                View all actions <span aria-hidden="true">&rarr;</span>
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Projects Section */}
      {dashboardData?.topProjects && dashboardData.topProjects.length > 0 && (
        <div className="bg-white shadow rounded-lg mb-6">
          <div className="px-4 py-5 sm:p-6">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-medium text-black">
                Project Funding Status
              </h2>
              <Link
                href="/projects"
                className="text-sm text-blue-600 hover:text-blue-800"
              >
                View All Projects
              </Link>
            </div>

            <div className="mb-4">
              <div className="flex justify-between mb-1">
                <span className="text-sm text-black">
                  Overall Funding Progress:{" "}
                  {dashboardData.projectFundingPercentage?.toFixed(1)}%
                </span>
                <span className="text-sm text-black">
                  {dashboardData.fundedProjectCount} of{" "}
                  {dashboardData.projectCount} projects funded
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div
                  className="h-2 rounded-full bg-green-500"
                  style={{
                    width: `${dashboardData.projectFundingPercentage}%`,
                  }}
                ></div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {dashboardData.topProjects.map((project) => (
                <div
                  key={project.id}
                  className={`rounded-lg border p-4 relative ${
                    project.status === "funded"
                      ? "bg-green-50 border-green-200"
                      : project.status === "almost_funded"
                      ? "bg-blue-50 border-blue-200"
                      : "bg-white border-gray-200"
                  }`}
                >
                  <div
                    className={`absolute top-3 right-3 px-2 py-1 text-xs font-bold rounded-full 
                    ${
                      project.status === "funded"
                        ? "bg-green-100 text-green-800"
                        : project.status === "almost_funded"
                        ? "bg-blue-100 text-blue-800"
                        : "bg-gray-100 text-gray-800"
                    }`}
                  >
                    {project.fundingPercentage.toFixed(0)}%
                  </div>
                  <h3 className="font-medium truncate pr-16">{project.name}</h3>
                  <div className="w-full bg-gray-200 rounded-full h-1.5 mt-2">
                    <div
                      className={`h-1.5 rounded-full ${
                        project.status === "funded"
                          ? "bg-green-500"
                          : project.status === "almost_funded"
                          ? "bg-blue-500"
                          : "bg-yellow-500"
                      }`}
                      style={{ width: `${project.fundingPercentage}%` }}
                    ></div>
                  </div>
                  <div className="mt-2 flex justify-between text-xs">
                    <span>
                      ${project.currentFunding.toFixed(2)} of $
                      {project.budget.toFixed(2)}
                    </span>
                    <div className="space-x-2">
                      <Link
                        href={`/projects/${project.id}/fund`}
                        className="text-green-600"
                      >
                        Fund
                      </Link>
                      <Link
                        href={`/projects/${project.id}`}
                        className="text-blue-600"
                      >
                        View
                      </Link>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
