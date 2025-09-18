import React, { useState } from "react";

interface BankAccountFormProps {
  onSubmit: (accountData: BankAccountData) => Promise<void>;
  initialValues?: BankAccountData;
  isEditing?: boolean;
}

export interface BankAccountData {
  name: string;
  balance: number;
}

const BankAccountForm: React.FC<BankAccountFormProps> = ({
  onSubmit,
  initialValues,
  isEditing = false,
}) => {
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<BankAccountData>({
    name: initialValues?.name || "",
    balance: initialValues?.balance || 0,
  });

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;

    if (name === "balance") {
      setFormData({
        ...formData,
        [name]: parseFloat(value),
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
      if (!isEditing) {
        // Clear the form if not editing
        setFormData({
          name: "",
          balance: 0,
        });
      }
    } catch (error) {
      console.error("Error submitting bank account:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label htmlFor="name" className="block text-sm font-medium text-black">
          Account Name
        </label>
        <input
          type="text"
          name="name"
          id="name"
          required
          value={formData.name}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
        />
      </div>

      <div>
        <label
          htmlFor="balance"
          className="block text-sm font-medium text-black"
        >
          Current Balance ($)
        </label>
        <input
          type="number"
          name="balance"
          id="balance"
          step="0.01"
          value={formData.balance || ""}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
        />
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={loading}
          className="inline-flex justify-center py-2 px-4 border border-transparent shadow-sm text-sm font-medium rounded-md text-white bg-yellow-600 hover:bg-yellow-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-yellow-500 disabled:bg-yellow-300"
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
              Saving...
            </span>
          ) : isEditing ? (
            "Update Account"
          ) : (
            "Add Account"
          )}
        </button>
      </div>
    </form>
  );
};

export default BankAccountForm;
