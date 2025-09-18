"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import QuickAddIncome from "@/components/QuickAddIncome";

interface Income {
  id: number;
  amount: number;
  description: string;
  source: string;
  date: string;
  project_id: number | null;
}

export default function IncomePage() {
  const [incomes, setIncomes] = useState<Income[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeSource, setActiveSource] = useState<string | null>(null);
  const [totalIncome, setTotalIncome] = useState<number>(0);
  const [searchTerm, setSearchTerm] = useState<string>("");

  useEffect(() => {
    const fetchIncomes = async () => {
      try {
        const response = await fetch("/api/incomes");
        if (!response.ok) {
          throw new Error("Failed to fetch incomes");
        }
        const data = await response.json();
        setIncomes(data.incomes || []);

        // Calculate total income
        const total = data.incomes.reduce(
          (sum: number, income: Income) => sum + Number(income.amount),
          0
        );
        setTotalIncome(total);
      } catch (err) {
        setError("Failed to load incomes");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchIncomes();
  }, []);

  const handleDelete = async (id: number) => {
    if (window.confirm("Are you sure you want to delete this income entry?")) {
      try {
        const response = await fetch(`/api/incomes/${id}`, {
          method: "DELETE",
        });

        if (!response.ok) {
          throw new Error("Failed to delete income");
        }

        // Remove the deleted income from the state
        setIncomes((prevIncomes) =>
          prevIncomes.filter((income) => income.id !== id)
        );

        // Recalculate total
        const incomeToDelete = incomes.find((i) => i.id === id);
        if (incomeToDelete) {
          setTotalIncome((prev) => prev - Number(incomeToDelete.amount));
        }
      } catch (error) {
        console.error("Error deleting income:", error);
        alert("Failed to delete income");
      }
    }
  };

  // Get unique sources
  const sources = Array.from(
    new Set(incomes.map((income) => income.source))
  ).sort();

  // Filter incomes by source and search term
  const filteredIncomes = incomes.filter((income) => {
    const matchesSource = !activeSource || income.source === activeSource;
    const matchesSearch =
      !searchTerm ||
      income.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      income.source.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesSource && matchesSearch;
  });

  // Group incomes by month
  const incomesByMonth: { [key: string]: Income[] } = {};
  filteredIncomes.forEach((income) => {
    const date = new Date(income.date);
    const monthYear = `${date.toLocaleString("default", {
      month: "long",
    })} ${date.getFullYear()}`;

    if (!incomesByMonth[monthYear]) {
      incomesByMonth[monthYear] = [];
    }

    incomesByMonth[monthYear].push(income);
  });

  // Sort months chronologically (most recent first)
  const sortedMonths = Object.keys(incomesByMonth).sort((a, b) => {
    const dateA = new Date(incomesByMonth[a][0].date);
    const dateB = new Date(incomesByMonth[b][0].date);
    return dateB.getTime() - dateA.getTime();
  });

  // Calculate total for each month
  const monthlyTotals: { [key: string]: number } = {};
  sortedMonths.forEach((month) => {
    monthlyTotals[month] = incomesByMonth[month].reduce(
      (sum, income) => sum + Number(income.amount),
      0
    );
  });

  // Calculate total for each source
  const sourceTotals: { [key: string]: number } = {};
  sources.forEach((source) => {
    sourceTotals[source] = incomes
      .filter((income) => income.source === source)
      .reduce((sum, income) => sum + Number(income.amount), 0);
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-green-500 mx-auto"></div>
          <p className="mt-4 text-black">Loading income data...</p>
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
    <div className="space-y-6">
      <QuickAddIncome />
      {/* Header with summary */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-black">Income</h1>
            <p className="text-gray-600 mt-1">
              Track and manage your income sources
            </p>
          </div>
          <div className="mt-4 md:mt-0 flex flex-col md:flex-row items-center space-y-2 md:space-y-0 md:space-x-4">
            <div className="text-right">
              <p className="text-sm text-gray-600">Total Income</p>
              <p className="text-2xl font-bold text-green-600">
                ${totalIncome.toFixed(2)}
              </p>
            </div>
            <Link
              href="/income/new"
              className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
            >
              Add New Income
            </Link>
          </div>
        </div>

        {/* Search and filter */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
          <div className="relative w-full md:w-64">
            <input
              type="text"
              placeholder="Search income..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-green-500"
            />
            <div className="absolute left-3 top-2.5 text-gray-400">
              <svg
                xmlns="http://www.w3.org/2000/svg"
                className="h-5 w-5"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              onClick={() => setActiveSource(null)}
              className={`px-3 py-1 text-sm rounded-full ${
                !activeSource
                  ? "bg-green-100 text-green-800"
                  : "bg-gray-100 text-gray-800 hover:bg-gray-200"
              }`}
            >
              All Sources
            </button>
            {sources.map((source) => (
              <button
                key={source}
                onClick={() => setActiveSource(source)}
                className={`px-3 py-1 text-sm rounded-full ${
                  activeSource === source
                    ? "bg-green-100 text-green-800"
                    : "bg-gray-100 text-gray-800 hover:bg-gray-200"
                }`}
              >
                {source}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Source breakdown */}
      {!activeSource && (
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-black mb-4">
            Income by Source
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {sources.map((source) => (
              <div
                key={source}
                className="bg-gray-50 rounded-lg p-4 border border-gray-200"
              >
                <div className="flex justify-between items-center">
                  <h3 className="font-medium text-gray-900">{source}</h3>
                  <span className="text-green-600 font-medium">
                    ${sourceTotals[source].toFixed(2)}
                  </span>
                </div>
                <div className="mt-2">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-green-500 h-2 rounded-full"
                      style={{
                        width: `${(sourceTotals[source] / totalIncome) * 100}%`,
                      }}
                    ></div>
                  </div>
                  <p className="text-xs text-right mt-1 text-gray-600">
                    {((sourceTotals[source] / totalIncome) * 100).toFixed(1)}%
                    of total
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {incomes.length === 0 ? (
        <div className="bg-white shadow rounded-lg p-6 text-center">
          <p className="text-black">
            No income entries found. Add a new income to get started.
          </p>
        </div>
      ) : filteredIncomes.length === 0 ? (
        <div className="bg-white shadow rounded-lg p-6 text-center">
          <p className="text-black">
            No income entries match your current filters.
          </p>
        </div>
      ) : (
        <div className="space-y-8">
          {sortedMonths.map((month) => (
            <div
              key={month}
              className="bg-white shadow rounded-lg overflow-hidden"
            >
              <div className="px-6 py-4 bg-gray-50 border-b border-gray-200 flex justify-between items-center">
                <h2 className="text-lg font-medium text-black">{month}</h2>
                <span className="text-green-600 font-medium">
                  ${monthlyTotals[month].toFixed(2)}
                </span>
              </div>
              <div className="overflow-x-auto">
                <table className="min-w-full divide-y divide-gray-200">
                  <thead className="bg-gray-50">
                    <tr>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Date
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Description
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Source
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Amount
                      </th>
                      <th
                        scope="col"
                        className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                      >
                        Actions
                      </th>
                    </tr>
                  </thead>
                  <tbody className="bg-white divide-y divide-gray-200">
                    {incomesByMonth[month].map((income) => (
                      <tr key={income.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(income.date).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">
                          {income.description}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-green-100 text-green-800">
                            {income.source}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-green-600 font-medium">
                          ${Number(income.amount).toFixed(2)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <Link
                            href={`/income/${income.id}`}
                            className="text-blue-600 hover:text-blue-900 mr-4"
                          >
                            Edit
                          </Link>
                          <button
                            onClick={() => handleDelete(income.id)}
                            className="text-red-600 hover:text-red-900"
                          >
                            Delete
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
