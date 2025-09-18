"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";

interface BankAccount {
  id: number;
  name: string;
  balance: number;
  created_at: string;
  updated_at: string;
}

export default function AccountsPage() {
  const [accounts, setAccounts] = useState<BankAccount[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchAccounts = async () => {
      try {
        const response = await fetch("/api/bank-accounts");
        if (!response.ok) {
          throw new Error("Failed to fetch bank accounts");
        }
        const data = await response.json();
        setAccounts(data.bankAccounts || []);
      } catch (err) {
        setError("Failed to load bank accounts");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchAccounts();
  }, []);

  const calculateTotalBalance = () => {
    return accounts.reduce((sum, account) => sum + Number(account.balance), 0);
  };

  const handleDelete = async (id: number) => {
    if (window.confirm("Are you sure you want to delete this account?")) {
      try {
        const response = await fetch(`/api/bank-accounts/${id}`, {
          method: "DELETE",
        });

        if (!response.ok) {
          throw new Error("Failed to delete bank account");
        }

        // Remove the deleted account from the state
        setAccounts((prevAccounts) =>
          prevAccounts.filter((account) => account.id !== id)
        );
      } catch (error) {
        console.error("Error deleting bank account:", error);
        alert("Failed to delete bank account");
      }
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading accounts...</p>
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
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold text-black">Bank Accounts</h1>
        <Link
          href="/accounts/new"
          className="px-4 py-2 bg-yellow-600 text-white rounded-md hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500"
        >
          Add New Account
        </Link>
      </div>

      {accounts.length === 0 ? (
        <div className="bg-white shadow overflow-hidden sm:rounded-lg p-6 text-center">
          <p className="text-black">
            No bank accounts found. Add a new account to get started.
          </p>
        </div>
      ) : (
        <>
          <div className="bg-white shadow-sm rounded-lg p-4 mb-6">
            <h2 className="text-lg font-medium text-black mb-4">
              Account Summary
            </h2>
            <p className="text-2xl font-bold">
              Total Balance:{" "}
              <span className="text-blue-600">
                ${calculateTotalBalance().toFixed(2)}
              </span>
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {accounts.map((account) => (
              <div
                key={account.id}
                className="bg-white rounded-lg border border-gray-200 shadow-sm overflow-hidden"
              >
                <div className="p-5">
                  <h3 className="text-lg font-semibold text-gray-900">
                    {account.name}
                  </h3>
                  <p className="mt-4 text-2xl font-bold text-blue-600">
                    ${Number(account.balance).toFixed(2)}
                  </p>
                  <p className="mt-2 text-xs text-gray-500">
                    Last updated:{" "}
                    {new Date(account.updated_at).toLocaleString()}
                  </p>
                </div>
                <div className="bg-gray-50 px-5 py-3 flex justify-between">
                  <Link
                    href={`/accounts/${account.id}/edit`}
                    className="text-sm font-medium text-blue-600 hover:text-blue-800"
                  >
                    Update Balance
                  </Link>
                  <button
                    onClick={() => handleDelete(account.id)}
                    className="text-sm font-medium text-red-600 hover:text-red-800"
                  >
                    Delete
                  </button>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
