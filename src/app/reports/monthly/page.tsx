"use client";

import React, { useState, useEffect, Suspense } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";

// Extract the component that uses useSearchParams into a separate client component
function MonthlyReportContent() {
  const searchParams = useSearchParams();
  const currentDate = new Date();

  const [month, setMonth] = useState<number>(
    searchParams.get("month")
      ? Number(searchParams.get("month"))
      : currentDate.getMonth() + 1
  );

  const [year, setYear] = useState<number>(
    searchParams.get("year")
      ? Number(searchParams.get("year"))
      : currentDate.getFullYear()
  );

  const [reportData, setReportData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const fetchReportData = async () => {
    try {
      setLoading(true);
      const response = await fetch(
        `/api/reports/monthly?month=${month}&year=${year}`
      );

      if (!response.ok) {
        throw new Error("Failed to fetch report data");
      }

      const data = await response.json();
      setReportData(data);
      setError(null);
    } catch (err) {
      console.error("Error fetching monthly report:", err);
      setError("Failed to load monthly report data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReportData();
  }, [month, year]);

  const handleMonthChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setMonth(Number(e.target.value));
  };

  const handleYearChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    setYear(Number(e.target.value));
  };

  const downloadExcel = async () => {
    try {
      const response = await fetch(
        `/api/reports/monthly/excel?month=${month}&year=${year}`
      );

      if (!response.ok) {
        throw new Error("Failed to generate Excel report");
      }

      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.style.display = "none";
      a.href = url;
      a.download = `Financial_Report_${year}_${month}.xlsx`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
    } catch (err) {
      console.error("Error downloading Excel report:", err);
      alert("Failed to download Excel report");
    }
  };

  const monthNames = [
    "January",
    "February",
    "March",
    "April",
    "May",
    "June",
    "July",
    "August",
    "September",
    "October",
    "November",
    "December",
  ];

  // Generate array of years (current year - 5 to current year + 5)
  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 11 }, (_, i) => currentYear - 5 + i);

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-black">Loading monthly report...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
        <p className="font-medium">Error: {error}</p>
        <p className="mt-2">Please try again later.</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-black">
          Monthly Financial Report
        </h1>

        <div className="flex space-x-4">
          <div className="flex items-center space-x-2">
            <label htmlFor="month" className="text-sm font-medium text-black">
              Month:
            </label>
            <select
              id="month"
              value={month}
              onChange={handleMonthChange}
              className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            >
              {monthNames.map((name, index) => (
                <option key={index} value={index + 1}>
                  {name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <label htmlFor="year" className="text-sm font-medium text-black">
              Year:
            </label>
            <select
              id="year"
              value={year}
              onChange={handleYearChange}
              className="rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
            >
              {years.map((year) => (
                <option key={year} value={year}>
                  {year}
                </option>
              ))}
            </select>
          </div>

          <button
            onClick={downloadExcel}
            className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
          >
            Download Excel
          </button>
        </div>
      </div>

      {reportData && (
        <>
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="bg-white shadow rounded-lg p-4">
              <h3 className="text-sm font-medium text-black">Total Income</h3>
              <p className="mt-1 text-2xl font-semibold text-green-600">
                ${reportData.summary.totalIncome.toFixed(2)}
              </p>
            </div>

            <div className="bg-white shadow rounded-lg p-4">
              <h3 className="text-sm font-medium text-black">Total Expenses</h3>
              <p className="mt-1 text-2xl font-semibold text-red-600">
                ${reportData.summary.totalExpenses.toFixed(2)}
              </p>
            </div>

            <div className="bg-white shadow rounded-lg p-4">
              <h3 className="text-sm font-medium text-black">
                Project Funding
              </h3>
              <p className="mt-1 text-2xl font-semibold text-purple-600">
                ${reportData.summary.totalProjectFunding.toFixed(2)}
              </p>
            </div>

            <div className="bg-white shadow rounded-lg p-4">
              <h3 className="text-sm font-medium text-black">Net Cash Flow</h3>
              <p
                className={`mt-1 text-2xl font-semibold ${
                  reportData.summary.netCashFlow >= 0
                    ? "text-green-600"
                    : "text-red-600"
                }`}
              >
                ${reportData.summary.netCashFlow.toFixed(2)}
              </p>
            </div>
          </div>

          {/* Categories Breakdown */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Expense Categories */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h2 className="text-lg font-medium text-black mb-4">
                  Expenses by Category
                </h2>

                {reportData.expensesByCategory.length === 0 ? (
                  <p className="text-black">No expenses for this month.</p>
                ) : (
                  <div className="space-y-4">
                    {reportData.expensesByCategory.map(
                      (category: any, index: number) => (
                        <div key={index} className="flex items-center">
                          <div className="w-full">
                            <div className="flex justify-between mb-1">
                              <span className="text-sm font-medium text-black">
                                {category.category} (
                                {category.transaction_count} transactions)
                              </span>
                              <span className="text-sm font-medium text-red-600">
                                ${Number(category.total_amount).toFixed(2)}
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-red-500 h-2 rounded-full"
                                style={{
                                  width: `${
                                    (Number(category.total_amount) /
                                      reportData.summary.totalExpenses) *
                                    100
                                  }%`,
                                }}
                              ></div>
                            </div>
                            <p className="text-xs text-right mt-1 text-gray-600">
                              {(
                                (Number(category.total_amount) /
                                  reportData.summary.totalExpenses) *
                                100
                              ).toFixed(1)}
                              % of total
                            </p>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* Income Sources */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h2 className="text-lg font-medium text-black mb-4">
                  Income by Source
                </h2>

                {reportData.incomesBySource.length === 0 ? (
                  <p className="text-black">No income for this month.</p>
                ) : (
                  <div className="space-y-4">
                    {reportData.incomesBySource.map(
                      (source: any, index: number) => (
                        <div key={index} className="flex items-center">
                          <div className="w-full">
                            <div className="flex justify-between mb-1">
                              <span className="text-sm font-medium text-black">
                                {source.source} ({source.transaction_count}{" "}
                                transactions)
                              </span>
                              <span className="text-sm font-medium text-green-600">
                                ${Number(source.total_amount).toFixed(2)}
                              </span>
                            </div>
                            <div className="w-full bg-gray-200 rounded-full h-2">
                              <div
                                className="bg-green-500 h-2 rounded-full"
                                style={{
                                  width: `${
                                    (Number(source.total_amount) /
                                      reportData.summary.totalIncome) *
                                    100
                                  }%`,
                                }}
                              ></div>
                            </div>
                            <p className="text-xs text-right mt-1 text-gray-600">
                              {(
                                (Number(source.total_amount) /
                                  reportData.summary.totalIncome) *
                                100
                              ).toFixed(1)}
                              % of total
                            </p>
                          </div>
                        </div>
                      )
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Project Funding */}
          {reportData.projectFunding.length > 0 && (
            <div className="bg-white shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h2 className="text-lg font-medium text-black mb-4">
                  Project Funding
                </h2>
                <div className="overflow-x-auto">
                  <table className="min-w-full divide-y divide-gray-200">
                    <thead className="bg-gray-50">
                      <tr>
                        <th
                          scope="col"
                          className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          Project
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
                          Date
                        </th>
                        <th
                          scope="col"
                          className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider"
                        >
                          Amount
                        </th>
                      </tr>
                    </thead>
                    <tbody className="bg-white divide-y divide-gray-200">
                      {reportData.projectFunding.map(
                        (funding: any, index: number) => (
                          <tr key={index}>
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                              {funding.project_name}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {funding.description || "Project funding"}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                              {new Date(funding.date).toLocaleDateString()}
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-purple-600 font-medium">
                              ${Number(funding.amount).toFixed(2)}
                            </td>
                          </tr>
                        )
                      )}
                    </tbody>
                    <tfoot className="bg-gray-50">
                      <tr>
                        <th
                          scope="row"
                          colSpan={3}
                          className="px-6 py-3 text-left text-sm font-medium text-gray-900"
                        >
                          Total Project Funding
                        </th>
                        <td className="px-6 py-3 text-right text-sm font-medium text-purple-600">
                          ${reportData.summary.totalProjectFunding.toFixed(2)}
                        </td>
                      </tr>
                    </tfoot>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* Transactions List */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Expenses List */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h2 className="text-lg font-medium text-black mb-4">
                  Expenses
                </h2>

                {reportData.expenses.filter(
                  (e: any) => e.category !== "Project Funding"
                ).length === 0 ? (
                  <p className="text-black">No expenses for this month.</p>
                ) : (
                  <div className="overflow-y-auto max-h-80">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th
                            scope="col"
                            className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            Date
                          </th>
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
                            Category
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
                        {reportData.expenses
                          .filter(
                            (expense: any) =>
                              expense.category !== "Project Funding"
                          )
                          .map((expense: any) => (
                            <tr key={expense.id}>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                                {new Date(expense.date).toLocaleDateString()}
                              </td>
                              <td className="px-4 py-2 text-sm text-gray-900">
                                {expense.description}
                              </td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                                {expense.category}
                              </td>
                              <td className="px-4 py-2 whitespace-nowrap text-sm text-right text-red-600">
                                ${Number(expense.amount).toFixed(2)}
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>

            {/* Income List */}
            <div className="bg-white shadow rounded-lg">
              <div className="px-4 py-5 sm:p-6">
                <h2 className="text-lg font-medium text-black mb-4">Income</h2>

                {reportData.incomes.length === 0 ? (
                  <p className="text-black">No income for this month.</p>
                ) : (
                  <div className="overflow-y-auto max-h-80">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gray-50">
                        <tr>
                          <th
                            scope="col"
                            className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider"
                          >
                            Date
                          </th>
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
                            Source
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
                        {reportData.incomes.map((income: any) => (
                          <tr key={income.id}>
                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                              {new Date(income.date).toLocaleDateString()}
                            </td>
                            <td className="px-4 py-2 text-sm text-gray-900">
                              {income.description}
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm text-gray-500">
                              {income.source}
                            </td>
                            <td className="px-4 py-2 whitespace-nowrap text-sm text-right text-green-600">
                              ${Number(income.amount).toFixed(2)}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// Main component with Suspense
export default function MonthlyReportPage() {
  return (
    <Suspense
      fallback={
        <div className="flex justify-center items-center min-h-[60vh]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
            <p className="mt-4 text-black">Loading monthly report...</p>
          </div>
        </div>
      }
    >
      <MonthlyReportContent />
    </Suspense>
  );
}
