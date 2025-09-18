"use client";

import React from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import FundProjectForm, { FundingData } from "@/components/FundProjectForm";

interface FundProjectPageProps {
  params: {
    id: string;
  };
}

export default function FundProjectPage({ params }: FundProjectPageProps) {
  const { id } = params;
  const router = useRouter();

  const handleSubmit = async (fundingData: FundingData) => {
    try {
      const response = await fetch(`/api/projects/${id}/fund`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(fundingData),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to fund project");
      }

      // Redirect back to project details page
      router.push(`/projects/${id}`);
      router.refresh();
    } catch (error) {
      console.error("Error funding project:", error);
      alert(error instanceof Error ? error.message : "Failed to fund project");
      throw error;
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-black">Fund Project</h1>
        <p className="text-black mt-1">
          Transfer funds from a bank account to this project
        </p>
      </div>

      <div className="bg-white shadow-sm rounded-lg p-6">
        <FundProjectForm projectId={id} onSubmit={handleSubmit} />
      </div>

      <div className="mt-4">
        <Link
          href={`/projects/${id}`}
          className="text-blue-600 hover:text-blue-800"
        >
          &larr; Back to project
        </Link>
      </div>
    </div>
  );
}
