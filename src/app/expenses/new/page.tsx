"use client";

import React from "react";
import { useRouter } from "next/navigation";
import ExpenseForm, { ExpenseData } from "@/components/ExpenseForm";

export default function NewExpensePage() {
  const router = useRouter();

  const handleSubmit = async (expenseData: ExpenseData) => {
    try {
      const response = await fetch("/api/expenses", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(expenseData),
      });

      if (!response.ok) {
        throw new Error("Failed to create expense");
      }

      router.push("/expenses");
      router.refresh();
    } catch (error) {
      console.error("Error creating expense:", error);
      throw error;
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-black">Add New Expense</h1>
      </div>

      <div className="bg-white shadow-sm rounded-lg p-6">
        <ExpenseForm onSubmit={handleSubmit} />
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
