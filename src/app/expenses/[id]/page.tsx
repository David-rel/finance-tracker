"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ExpenseForm, { ExpenseData } from "@/components/ExpenseForm";

interface ExpensePageProps {
  params: {
    id: string;
  };
}

export default function ExpensePage({ params }: ExpensePageProps) {
  const { id } = params;
  const router = useRouter();
  const [expense, setExpense] = useState<ExpenseData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchExpense = async () => {
      try {
        const response = await fetch(`/api/expenses/${id}`);
        if (!response.ok) {
          throw new Error("Failed to fetch expense");
        }
        const data = await response.json();

        // Format the data for the form
        setExpense({
          amount: data.expense.amount,
          description: data.expense.description,
          category: data.expense.category,
          date: new Date(data.expense.date).toISOString().split("T")[0],
          projectId: data.expense.project_id,
        });
      } catch (err) {
        setError("Failed to load expense");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchExpense();
  }, [id]);

  const handleSubmit = async (expenseData: ExpenseData) => {
    try {
      const response = await fetch(`/api/expenses/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(expenseData),
      });

      if (!response.ok) {
        throw new Error("Failed to update expense");
      }

      router.push("/expenses");
      router.refresh();
    } catch (error) {
      console.error("Error updating expense:", error);
      throw error;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading expense...</p>
        </div>
      </div>
    );
  }

  if (error || !expense) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
        <p className="font-medium">Error: {error || "Expense not found"}</p>
        <p className="mt-2">Please go back and try again.</p>
        <button
          onClick={() => router.back()}
          className="mt-4 text-blue-600 hover:text-blue-800"
        >
          &larr; Back
        </button>
      </div>
    );
  }

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-black">Edit Expense</h1>
      </div>

      <div className="bg-white shadow-sm rounded-lg p-6">
        <ExpenseForm
          onSubmit={handleSubmit}
          initialValues={expense}
          isEditing={true}
        />
      </div>

      <div className="mt-4">
        <button
          onClick={() => router.back()}
          className="text-blue-600 hover:text-blue-800"
        >
          &larr; Back to expenses
        </button>
      </div>
    </div>
  );
}
