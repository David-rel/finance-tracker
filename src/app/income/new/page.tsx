"use client";

import React from "react";
import { useRouter } from "next/navigation";
import IncomeForm, { IncomeData } from "@/components/IncomeForm";

export default function NewIncomePage() {
  const router = useRouter();

  const handleSubmit = async (incomeData: IncomeData) => {
    try {
      const response = await fetch("/api/incomes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(incomeData),
      });

      if (!response.ok) {
        throw new Error("Failed to create income");
      }

      router.push("/income");
      router.refresh();
    } catch (error) {
      console.error("Error creating income:", error);
      throw error;
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-black">Add New Income</h1>
      </div>

      <div className="bg-white shadow-sm rounded-lg p-6">
        <IncomeForm onSubmit={handleSubmit} />
      </div>

      <div className="mt-4">
        <button
          onClick={() => router.back()}
          className="text-blue-600 hover:text-blue-800"
        >
          &larr; Back to income
        </button>
      </div>
    </div>
  );
}
