import React from "react";

interface Transaction {
  id: number;
  amount: number;
  description: string;
  source_category: string;
  date: string;
  type: "income" | "expense" | "project_funding";
}

interface TransactionItemProps {
  transaction: Transaction;
}

const TransactionItem: React.FC<TransactionItemProps> = ({ transaction }) => {
  const { amount, description, source_category, date, type } = transaction;

  const formattedDate = new Date(date).toLocaleDateString();
  const isIncome = type === "income";
  const isProjectFunding = type === "project_funding";

  return (
    <div className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
      <div className="flex items-center">
        <div
          className={`p-2 rounded-full mr-3 ${
            isIncome
              ? "bg-green-100"
              : isProjectFunding
              ? "bg-purple-100"
              : "bg-red-100"
          }`}
        >
          {isIncome ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4 text-green-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M5 10l7-7m0 0l7 7m-7-7v18"
              />
            </svg>
          ) : isProjectFunding ? (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4 text-purple-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10"
              />
            </svg>
          ) : (
            <svg
              xmlns="http://www.w3.org/2000/svg"
              className="h-4 w-4 text-red-600"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                strokeWidth={2}
                d="M19 14l-7 7m0 0l-7-7m7 7V3"
              />
            </svg>
          )}
        </div>
        <div>
          <h4 className="text-sm font-medium text-gray-800">{description}</h4>
          <p className="text-xs text-gray-500">
            {source_category} • {formattedDate}
          </p>
        </div>
      </div>
      <div
        className={`font-semibold ${
          isIncome
            ? "text-green-600"
            : isProjectFunding
            ? "text-purple-600"
            : "text-red-600"
        }`}
      >
        {isIncome ? "+" : isProjectFunding ? "→" : "-"}$
        {Math.abs(amount).toFixed(2)}
      </div>
    </div>
  );
};

export default TransactionItem;
