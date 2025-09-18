"use client";

import React from "react";
import { useRouter } from "next/navigation";
import BankAccountForm, { BankAccountData } from "@/components/BankAccountForm";

export default function NewAccountPage() {
  const router = useRouter();

  const handleSubmit = async (accountData: BankAccountData) => {
    try {
      const response = await fetch("/api/bank-accounts", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(accountData),
      });

      if (!response.ok) {
        throw new Error("Failed to create bank account");
      }

      router.push("/accounts");
      router.refresh();
    } catch (error) {
      console.error("Error creating bank account:", error);
      throw error;
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-black">Add New Bank Account</h1>
      </div>

      <div className="bg-white shadow-sm rounded-lg p-6">
        <BankAccountForm onSubmit={handleSubmit} />
      </div>

      <div className="mt-4">
        <button
          onClick={() => router.back()}
          className="text-blue-600 hover:text-blue-800"
        >
          &larr; Back to accounts
        </button>
      </div>
    </div>
  );
}
