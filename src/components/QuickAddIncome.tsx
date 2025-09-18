"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";

export default function QuickAddIncome() {
  const router = useRouter();
  const [isOpen, setIsOpen] = useState(false);
  const [amount, setAmount] = useState("");
  const [source, setSource] = useState("");
  const [description, setDescription] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  const sources = ["Work", "Family", "Other"];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!amount || !source) {
      alert("Please enter an amount and select a source");
      return;
    }

    setIsSubmitting(true);

    try {
      const response = await fetch("/api/incomes", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          amount: parseFloat(amount),
          description: description || `Quick ${source} income`,
          source,
          date: new Date().toISOString().split("T")[0],
        }),
      });

      if (!response.ok) {
        throw new Error("Failed to add income");
      }

      // Reset form and close modal
      setAmount("");
      setSource("");
      setDescription("");
      setIsOpen(false);

      // Refresh the page data
      router.refresh();
    } catch (error) {
      console.error("Error adding income:", error);
      alert("Failed to add income");
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      {/* Floating action button - only visible on mobile */}
      <button
        onClick={() => setIsOpen(true)}
        className="fixed bottom-6 right-6 z-50 w-14 h-14 rounded-full bg-green-600 text-white shadow-lg flex items-center justify-center md:hidden hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
        aria-label="Quick add income"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          className="h-6 w-6"
          fill="none"
          viewBox="0 0 24 24"
          stroke="currentColor"
        >
          <path
            strokeLinecap="round"
            strokeLinejoin="round"
            strokeWidth={2}
            d="M12 6v6m0 0v6m0-6h6m-6 0H6"
          />
        </svg>
      </button>

      {/* Modal */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-gray-500 bg-opacity-75 z-40"
            onClick={() => setIsOpen(false)}
          ></div>

          {/* Modal content */}
          <div className="fixed inset-0 z-50 overflow-y-auto">
            <div className="flex items-center justify-center min-h-screen p-4">
              <div
                className="bg-white rounded-lg shadow-xl w-full max-w-md mx-auto"
                onClick={(e) => e.stopPropagation()}
              >
                <div className="px-4 pt-5 pb-4 sm:p-6">
                  <h3 className="text-lg font-medium text-gray-900 mb-4">
                    Quick Add Income
                  </h3>

                  <form onSubmit={handleSubmit} className="space-y-4">
                    {/* Amount */}
                    <div>
                      <label
                        htmlFor="amount"
                        className="block text-sm font-medium text-black"
                      >
                        Amount ($)
                      </label>
                      <div className="mt-1">
                        <input
                          type="number"
                          name="amount"
                          id="amount"
                          step="0.01"
                          min="0.01"
                          required
                          value={amount}
                          onChange={(e) => setAmount(e.target.value)}
                          className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                          placeholder="0.00"
                          autoFocus
                        />
                      </div>
                    </div>

                    {/* Source */}
                    <div>
                      <label
                        htmlFor="source"
                        className="block text-sm font-medium text-black"
                      >
                        Source
                      </label>
                      <div className="mt-1 grid grid-cols-3 gap-2">
                        {sources.map((src) => (
                          <button
                            key={src}
                            type="button"
                            onClick={() => setSource(src)}
                            className={`py-2 px-4 border rounded-md text-sm font-medium ${
                              source === src
                                ? "bg-green-100 border-green-300 text-green-800"
                                : "bg-white border-gray-300 text-gray-700 hover:bg-gray-50"
                            }`}
                          >
                            {src}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Description (optional) */}
                    <div>
                      <label
                        htmlFor="description"
                        className="block text-sm font-medium text-black"
                      >
                        Description (optional)
                      </label>
                      <div className="mt-1">
                        <input
                          type="text"
                          name="description"
                          id="description"
                          value={description}
                          onChange={(e) => setDescription(e.target.value)}
                          className="shadow-sm focus:ring-green-500 focus:border-green-500 block w-full sm:text-sm border-gray-300 rounded-md"
                          placeholder={
                            source ? `Quick ${source} income` : "Quick income"
                          }
                        />
                      </div>
                    </div>

                    {/* Action buttons */}
                    <div className="mt-5 sm:grid sm:grid-cols-2 sm:gap-3">
                      <button
                        type="button"
                        onClick={() => setIsOpen(false)}
                        className="w-full inline-flex justify-center rounded-md border border-gray-300 shadow-sm px-4 py-2 bg-white text-base font-medium text-gray-700 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 sm:text-sm"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        disabled={isSubmitting || !amount || !source}
                        className="mt-3 sm:mt-0 w-full inline-flex justify-center rounded-md border border-transparent shadow-sm px-4 py-2 bg-green-600 text-base font-medium text-white hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500 sm:text-sm disabled:bg-gray-300"
                      >
                        {isSubmitting ? "Saving..." : "Save Income"}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </>
  );
}
