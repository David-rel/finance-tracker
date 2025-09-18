"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import IncomeForm, { IncomeData } from "@/components/IncomeForm";

interface IncomePageProps {
  params: {
    id: string;
  };
}

export default function IncomePage({ params }: IncomePageProps) {
  const { id } = params;
  const router = useRouter();
  const [income, setIncome] = useState<IncomeData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchIncome = async () => {
      try {
        const response = await fetch(`/api/incomes/${id}`);
        if (!response.ok) {
          throw new Error("Failed to fetch income");
        }
        const data = await response.json();

        // Format the data for the form
        setIncome({
          amount: data.income.amount,
          description: data.income.description,
          source: data.income.source,
          date: new Date(data.income.date).toISOString().split("T")[0],
          projectId: data.income.project_id,
        });
      } catch (err) {
        setError("Failed to load income");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchIncome();
  }, [id]);

  const handleSubmit = async (incomeData: IncomeData) => {
    try {
      const response = await fetch(`/api/incomes/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(incomeData),
      });

      if (!response.ok) {
        throw new Error("Failed to update income");
      }

      router.push("/income");
      router.refresh();
    } catch (error) {
      console.error("Error updating income:", error);
      throw error;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading income...</p>
        </div>
      </div>
    );
  }

  if (error || !income) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
        <p className="font-medium">Error: {error || "Income not found"}</p>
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
        <h1 className="text-2xl font-bold text-black">Edit Income</h1>
      </div>

      <div className="bg-white shadow-sm rounded-lg p-6">
        <IncomeForm
          onSubmit={handleSubmit}
          initialValues={income}
          isEditing={true}
        />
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
