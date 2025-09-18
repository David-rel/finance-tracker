"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import BankAccountForm, { BankAccountData } from "@/components/BankAccountForm";

interface AccountPageProps {
  params: {
    id: string;
  };
}

export default function EditAccountPage({ params }: AccountPageProps) {
  const { id } = params;
  const router = useRouter();
  const [account, setAccount] = useState<BankAccountData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAccount = async () => {
      try {
        const response = await fetch(`/api/bank-accounts/${id}`);
        if (!response.ok) {
          throw new Error("Failed to fetch bank account");
        }
        const data = await response.json();

        // Format the data for the form
        setAccount({
          name: data.bankAccount.name,
          balance: data.bankAccount.balance,
        });
      } catch (err) {
        setError("Failed to load bank account");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchAccount();
  }, [id]);

  const handleSubmit = async (accountData: BankAccountData) => {
    try {
      const response = await fetch(`/api/bank-accounts/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(accountData),
      });

      if (!response.ok) {
        throw new Error("Failed to update bank account");
      }

      router.push("/accounts");
      router.refresh();
    } catch (error) {
      console.error("Error updating bank account:", error);
      throw error;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading account...</p>
        </div>
      </div>
    );
  }

  if (error || !account) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
        <p className="font-medium">Error: {error || "Account not found"}</p>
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
        <h1 className="text-2xl font-bold text-black">Edit Bank Account</h1>
      </div>

      <div className="bg-white shadow-sm rounded-lg p-6">
        <BankAccountForm
          onSubmit={handleSubmit}
          initialValues={account}
          isEditing={true}
        />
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
