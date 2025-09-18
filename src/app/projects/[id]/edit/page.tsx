"use client";

import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import ProjectForm, { ProjectData } from "@/components/ProjectForm";

interface ProjectPageProps {
  params: {
    id: string;
  };
}

export default function EditProjectPage({ params }: ProjectPageProps) {
  const { id } = params;
  const router = useRouter();
  const [project, setProject] = useState<ProjectData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchProject = async () => {
      try {
        const response = await fetch(`/api/projects/${id}`);
        if (!response.ok) {
          throw new Error("Failed to fetch project");
        }
        const data = await response.json();

        // Format the data for the form
        setProject({
          name: data.project.name,
          description: data.project.description || "",
          budget: data.project.budget || 0,
        });
      } catch (err) {
        setError("Failed to load project");
        console.error(err);
      } finally {
        setLoading(false);
      }
    };

    fetchProject();
  }, [id]);

  const handleSubmit = async (projectData: ProjectData) => {
    try {
      const response = await fetch(`/api/projects/${id}`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(projectData),
      });

      if (!response.ok) {
        throw new Error("Failed to update project");
      }

      router.push(`/projects/${id}`);
      router.refresh();
    } catch (error) {
      console.error("Error updating project:", error);
      throw error;
    }
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading project...</p>
        </div>
      </div>
    );
  }

  if (error || !project) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 p-4 rounded-lg">
        <p className="font-medium">Error: {error || "Project not found"}</p>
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
        <h1 className="text-2xl font-bold text-black">Edit Project</h1>
      </div>

      <div className="bg-white shadow-sm rounded-lg p-6">
        <ProjectForm
          onSubmit={handleSubmit}
          initialValues={project}
          isEditing={true}
        />
      </div>

      <div className="mt-4">
        <button
          onClick={() => router.back()}
          className="text-blue-600 hover:text-blue-800"
        >
          &larr; Back to project
        </button>
      </div>
    </div>
  );
}
