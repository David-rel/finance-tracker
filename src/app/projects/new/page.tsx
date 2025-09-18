"use client";

import React from "react";
import { useRouter } from "next/navigation";
import ProjectForm, { ProjectData } from "@/components/ProjectForm";

export default function NewProjectPage() {
  const router = useRouter();

  const handleSubmit = async (projectData: ProjectData) => {
    try {
      const response = await fetch("/api/projects", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(projectData),
      });

      if (!response.ok) {
        throw new Error("Failed to create project");
      }

      router.push("/projects");
      router.refresh();
    } catch (error) {
      console.error("Error creating project:", error);
      throw error;
    }
  };

  return (
    <div>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-black">Create New Project</h1>
      </div>

      <div className="bg-white shadow-sm rounded-lg p-6">
        <ProjectForm onSubmit={handleSubmit} />
      </div>

      <div className="mt-4">
        <button
          onClick={() => router.back()}
          className="text-blue-600 hover:text-blue-800"
        >
          &larr; Back to projects
        </button>
      </div>
    </div>
  );
}
