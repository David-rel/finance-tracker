import React, { useState, useEffect } from "react";

interface FundProjectFormProps {
  projectId: string;
  onSubmit: (fundingData: FundingData) => Promise<void>;
}

export interface FundingData {
  amount: number;
  bankAccountId: number;
  description: string;
  date: string;
}

const FundProjectForm: React.FC<FundProjectFormProps> = ({
  projectId,
  onSubmit,
}) => {
  const [bankAccounts, setBankAccounts] = useState<
    { id: number; name: string; balance: number }[]
  >([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<FundingData>({
    amount: 0,
    bankAccountId: 0,
    description: "",
    date: new Date().toISOString().split("T")[0],
  });

  useEffect(() => {
    const fetchBankAccounts = async () => {
      try {
        const response = await fetch("/api/bank-accounts");
        if (!response.ok) {
          throw new Error("Failed to fetch bank accounts");
        }
        const data = await response.json();
        setBankAccounts(data.bankAccounts || []);

        // Set default bank account if available
        if (data.bankAccounts && data.bankAccounts.length > 0) {
          setFormData((prev) => ({
            ...prev,
            bankAccountId: data.bankAccounts[0].id,
          }));
        }
      } catch (error) {
        console.error("Error fetching bank accounts:", error);
      }
    };

    fetchBankAccounts();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<
      HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
    >
  ) => {
    const { name, value } = e.target;

    if (name === "amount") {
      setFormData({
        ...formData,
        [name]: parseFloat(value) || 0,
      });
    } else if (name === "bankAccountId") {
      setFormData({
        ...formData,
        [name]: parseInt(value, 10),
      });
    } else {
      setFormData({
        ...formData,
        [name]: value,
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      await onSubmit(formData);
      // Reset form after submission
      setFormData({
        amount: 0,
        bankAccountId: formData.bankAccountId,
        description: "",
        date: new Date().toISOString().split("T")[0],
      });
    } catch (error) {
      console.error("Error funding project:", error);
    } finally {
      setLoading(false);
    }
  };

  const selectedAccount = bankAccounts.find(
    (account) => account.id === formData.bankAccountId
  );

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="bankAccountId"
          className="block text-sm font-medium text-black"
        >
          Source Account
        </label>
        <select
          name="bankAccountId"
          id="bankAccountId"
          required
          value={formData.bankAccountId || ""}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
        >
          <option value="">Select account</option>
          {bankAccounts.map((account) => (
            <option key={account.id} value={account.id}>
              {account.name} (${Number(account.balance).toFixed(2)})
            </option>
          ))}
        </select>
      </div>

      <div>
        <label
          htmlFor="amount"
          className="block text-sm font-medium text-black"
        >
          Amount to Fund ($)
        </label>
        <input
          type="number"
          name="amount"
          id="amount"
          required
          step="0.01"
          min="0.01"
          max={selectedAccount ? selectedAccount.balance : undefined}
          value={formData.amount || ""}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
        />
        {selectedAccount && formData.amount > selectedAccount.balance && (
          <p className="text-red-500 text-xs mt-1">
            Amount exceeds available balance ($
            {Number(selectedAccount.balance).toFixed(2)})
          </p>
        )}
      </div>

      <div>
        <label
          htmlFor="description"
          className="block text-sm font-medium text-black"
        >
          Description/Note
        </label>
        <textarea
          name="description"
          id="description"
          rows={2}
          value={formData.description}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
          placeholder=""
        />
      </div>

      <div>
        <label htmlFor="date" className="block text-sm font-medium text-black">
          Date
        </label>
        <input
          type="date"
          name="date"
          id="date"
          required
          value={formData.date}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
        />
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={
            loading ||
            !formData.amount ||
            !formData.bankAccountId ||
            (selectedAccount && formData.amount > selectedAccount.balance)
          }
          className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:bg-blue-300"
        >
          {loading ? (
            <span className="inline-flex items-center">
              <svg
                className="animate-spin -ml-1 mr-2 h-4 w-4 text-white"
                fill="none"
                viewBox="0 0 24 24"
              >
                <circle
                  className="opacity-25"
                  cx="12"
                  cy="12"
                  r="10"
                  stroke="currentColor"
                  strokeWidth="4"
                ></circle>
                <path
                  className="opacity-75"
                  fill="currentColor"
                  d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                ></path>
              </svg>
              Processing...
            </span>
          ) : (
            "Fund Project"
          )}
        </button>
      </div>
    </form>
  );
};

export default FundProjectForm;
