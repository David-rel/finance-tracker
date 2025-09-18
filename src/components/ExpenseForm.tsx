import React, { useState, useEffect } from "react";

interface ExpenseFormProps {
  onSubmit: (expenseData: ExpenseData) => Promise<void>;
  initialValues?: ExpenseData;
  isEditing?: boolean;
}

export interface ExpenseData {
  amount: number;
  description: string;
  category: string;
  date: string;
  projectId?: number | null;
}

const ExpenseForm: React.FC<ExpenseFormProps> = ({
  onSubmit,
  initialValues,
  isEditing = false,
}) => {
  const [projects, setProjects] = useState<{ id: number; name: string }[]>([]);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState<ExpenseData>({
    amount: initialValues?.amount || 0,
    description: initialValues?.description || "",
    category: initialValues?.category || "",
    date: initialValues?.date || new Date().toISOString().split("T")[0],
    projectId: initialValues?.projectId || null,
  });

  useEffect(() => {
    const fetchProjects = async () => {
      try {
        const response = await fetch("/api/projects");
        if (!response.ok) {
          throw new Error("Failed to fetch projects");
        }
        const data = await response.json();
        setProjects(data.projects || []);
      } catch (error) {
        console.error("Error fetching projects:", error);
      }
    };

    fetchProjects();
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
    const { name, value } = e.target;

    if (name === "amount") {
      setFormData({
        ...formData,
        [name]: parseFloat(value),
      });
    } else if (name === "projectId") {
      setFormData({
        ...formData,
        projectId: value === "" ? null : parseInt(value, 10),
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
          amount: 0,
          description: "",
          category: "",
          date: new Date().toISOString().split("T")[0],
          projectId: null,
        });
      }
    } catch (error) {
      console.error("Error submitting expense:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label
          htmlFor="description"
          className="block text-sm font-medium text-black"
        >
          Description
        </label>
        <input
          type="text"
          name="description"
          id="description"
          required
          value={formData.description}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
        />
      </div>

      <div>
        <label
          htmlFor="amount"
          className="block text-sm font-medium text-black"
        >
          Amount ($)
        </label>
        <input
          type="number"
          name="amount"
          id="amount"
          required
          step="0.01"
          min="0.01"
          value={formData.amount || ""}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
        />
      </div>

      <div>
        <label
          htmlFor="category"
          className="block text-sm font-medium text-black"
        >
          Category
        </label>
        <select
          name="category"
          id="category"
          required
          value={formData.category}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
        >
          <option value="">Select a category</option>
          <option value="Food">Food</option>
          <option value="Fast Food">Fast Food</option>
          <option value="Gas">Gas</option>
          <option value="Miscellaneous">Miscellaneous</option>
        </select>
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

      <div>
        <label
          htmlFor="projectId"
          className="block text-sm font-medium text-black"
        >
          Project (Optional)
        </label>
        <select
          name="projectId"
          id="projectId"
          value={formData.projectId ?? ""}
          onChange={handleChange}
          className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 sm:text-sm"
        >
          <option value="">None</option>
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.name}
            </option>
          ))}
        </select>
      </div>

      <div className="pt-2">
        <button
          type="submit"
          disabled={loading}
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
              Saving...
            </span>
          ) : isEditing ? (
            "Update Expense"
          ) : (
            "Add Expense"
          )}
        </button>
      </div>
    </form>
  );
};

export default ExpenseForm;
