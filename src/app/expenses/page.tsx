"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import QuickAddExpense from "@/components/QuickAddExpense";

interface Expense {
  id: number;
  amount: number;
  description: string;
  category: string;
  date: string;
  project_id: number | null;
}

export default function ExpensesPage() {
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [totalExpenses, setTotalExpenses] = useState<number>(0);
  const [searchTerm, setSearchTerm] = useState<string>("");

  useEffect(() => {
    const fetchExpenses = async () => {
      try {
        const response = await fetch("/api/expenses");
        if (!response.ok) {
          throw new Error("Failed to fetch expenses");
        }
        const data = await response.json();
        setExpenses(data.expenses || []);

        // Calculate total expenses
        const total = data.expenses.reduce(
          (sum: number, expense: Expense) => sum + Number(expense.amount),
          0
        );
        setTotalExpenses(total);
      } catch (err) {
        setError("Failed to load expenses");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchExpenses();
  }, []);

  const handleDelete = async (id: number) => {
    if (window.confirm("Are you sure you want to delete this expense?")) {
      try {
        const response = await fetch(`/api/expenses/${id}`, {
          method: "DELETE",
        });

        if (!response.ok) {
          throw new Error("Failed to delete expense");
        }

        // Remove the deleted expense from the state
        setExpenses((prevExpenses) =>
          prevExpenses.filter((expense) => expense.id !== id)
        );

        // Recalculate total
        const expenseToDelete = expenses.find((e) => e.id === id);
        if (expenseToDelete) {
          setTotalExpenses((prev) => prev - Number(expenseToDelete.amount));
        }
      } catch (error) {
        console.error("Error deleting expense:", error);
        alert("Failed to delete expense");
      }
    }
  };

  // Get unique categories
  const categories = Array.from(
    new Set(expenses.map((expense) => expense.category))
  ).sort();

  // Filter expenses by category and search term
  const filteredExpenses = expenses.filter((expense) => {
    const matchesCategory =
      !activeCategory || expense.category === activeCategory;
    const matchesSearch =
      !searchTerm ||
      expense.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
      expense.category.toLowerCase().includes(searchTerm.toLowerCase());

    return matchesCategory && matchesSearch;
  });

  // Group expenses by month
  const expensesByMonth: { [key: string]: Expense[] } = {};
  filteredExpenses.forEach((expense) => {
    const date = new Date(expense.date);
    const monthYear = `${date.toLocaleString("default", {
      month: "long",
    })} ${date.getFullYear()}`;

    if (!expensesByMonth[monthYear]) {
      expensesByMonth[monthYear] = [];
    }

    expensesByMonth[monthYear].push(expense);
  });

  // Sort months chronologically (most recent first)
  const sortedMonths = Object.keys(expensesByMonth).sort((a, b) => {
    const dateA = new Date(expensesByMonth[a][0].date);
    const dateB = new Date(expensesByMonth[b][0].date);
    return dateB.getTime() - dateA.getTime();
  });

  // Calculate total for each month
  const monthlyTotals: { [key: string]: number } = {};
  sortedMonths.forEach((month) => {
    monthlyTotals[month] = expensesByMonth[month].reduce(
      (sum, expense) => sum + Number(expense.amount),
      0
    );
  });

  // Calculate total for each category
  const categoryTotals: { [key: string]: number } = {};
  categories.forEach((category) => {
    categoryTotals[category] = expenses
      .filter((expense) => expense.category === category)
      .reduce((sum, expense) => sum + Number(expense.amount), 0);
  });

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-black">Loading expenses...</p>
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
      <QuickAddExpense />
      {/* Header with summary */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-6">
          <div>
            <h1 className="text-2xl font-bold text-black">Expenses</h1>
            <p className="text-gray-600 mt-1">
              Track and manage your personal expenses
            </p>
          </div>
          <div className="mt-4 md:mt-0 flex flex-col md:flex-row items-center space-y-2 md:space-y-0 md:space-x-4">
            <div className="text-right">
              <p className="text-sm text-gray-600">Total Expenses</p>
              <p className="text-2xl font-bold text-red-600">
                ${totalExpenses.toFixed(2)}
              </p>
            </div>
            <Link
              href="/expenses/new"
              className="px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
            >
              Add New Expense
            </Link>
          </div>
        </div>

        {/* Search and filter */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
          <div className="relative w-full md:w-64">
            <input
              type="text"
              placeholder="Search expenses..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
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
              onClick={() => setActiveCategory(null)}
              className={`px-3 py-1 text-sm rounded-full ${
                !activeCategory
                  ? "bg-blue-100 text-blue-800"
                  : "bg-gray-100 text-gray-800 hover:bg-gray-200"
              }`}
            >
              All Categories
            </button>
            {categories.map((category) => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`px-3 py-1 text-sm rounded-full ${
                  activeCategory === category
                    ? "bg-blue-100 text-blue-800"
                    : "bg-gray-100 text-gray-800 hover:bg-gray-200"
                }`}
              >
                {category}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Category breakdown */}
      {!activeCategory && (
        <div className="bg-white shadow rounded-lg p-6">
          <h2 className="text-lg font-medium text-black mb-4">
            Expenses by Category
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {categories.map((category) => (
              <div
                key={category}
                className="bg-gray-50 rounded-lg p-4 border border-gray-200"
              >
                <div className="flex justify-between items-center">
                  <h3 className="font-medium text-gray-900">{category}</h3>
                  <span className="text-red-600 font-medium">
                    ${categoryTotals[category].toFixed(2)}
                  </span>
                </div>
                <div className="mt-2">
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-red-500 h-2 rounded-full"
                      style={{
                        width: `${
                          (categoryTotals[category] / totalExpenses) * 100
                        }%`,
                      }}
                    ></div>
                  </div>
                  <p className="text-xs text-right mt-1 text-gray-600">
                    {((categoryTotals[category] / totalExpenses) * 100).toFixed(
                      1
                    )}
                    % of total
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {expenses.length === 0 ? (
        <div className="bg-white shadow rounded-lg p-6 text-center">
          <p className="text-black">
            No expenses found. Add a new expense to get started.
          </p>
        </div>
      ) : filteredExpenses.length === 0 ? (
        <div className="bg-white shadow rounded-lg p-6 text-center">
          <p className="text-black">No expenses match your current filters.</p>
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
                <span className="text-red-600 font-medium">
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
                        Category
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
                    {expensesByMonth[month].map((expense) => (
                      <tr key={expense.id} className="hover:bg-gray-50">
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          {new Date(expense.date).toLocaleDateString()}
                        </td>
                        <td className="px-6 py-4 text-sm font-medium text-gray-900">
                          {expense.description}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                          <span className="px-2 inline-flex text-xs leading-5 font-semibold rounded-full bg-red-100 text-red-800">
                            {expense.category}
                          </span>
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-sm text-right text-red-600 font-medium">
                          ${Number(expense.amount).toFixed(2)}
                        </td>
                        <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                          <Link
                            href={`/expenses/${expense.id}`}
                            className="text-blue-600 hover:text-blue-900 mr-4"
                          >
                            Edit
                          </Link>
                          <button
                            onClick={() => handleDelete(expense.id)}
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
