import React from "react";
import Link from "next/link";

interface ProjectData {
  id: number;
  name: string;
  budget: number;
  currentFunding: number;
  fundingPercentage: number;
  status: string;
}

interface ProjectStatusCardProps {
  project: ProjectData;
}

const ProjectStatusCard: React.FC<ProjectStatusCardProps> = ({ project }) => {
  // Set visual styles based on funding status
  let cardClass = "bg-white border-gray-200";
  let progressClass = "bg-gray-500";
  let statusText = "";

  switch (project.status) {
    case "funded":
      cardClass = "bg-green-50 border-green-200";
      progressClass = "bg-green-500";
      statusText = "FUNDED";
      break;
    case "almost_funded":
      cardClass = "bg-blue-50 border-blue-200";
      progressClass = "bg-blue-500";
      statusText = `${project.fundingPercentage.toFixed(0)}%`;
      break;
    case "in_progress":
      cardClass = "bg-yellow-50 border-yellow-200";
      progressClass = "bg-yellow-500";
      statusText = `${project.fundingPercentage.toFixed(0)}%`;
      break;
    default:
      statusText = "NEW";
  }

  return (
    <div
      className={`${cardClass} rounded-lg border shadow-sm overflow-hidden relative`}
    >
      <div
        className="absolute top-4 right-4 px-2 py-1 text-xs font-bold rounded-full bg-opacity-80 
                     ${project.status === 'funded' ? 'bg-green-100 text-green-800' : 
                      project.status === 'almost_funded' ? 'bg-blue-100 text-blue-800' : 
                      'bg-gray-100 text-gray-800'}"
      >
        {statusText}
      </div>

      <div className="p-5">
        <h3 className="text-lg font-semibold text-gray-900">{project.name}</h3>

        <div className="mt-4 grid grid-cols-2 gap-4">
          <div>
            <p className="text-sm text-gray-600">Target</p>
            <p className="text-base font-semibold">
              ${project.budget.toFixed(2)}
            </p>
          </div>
          <div>
            <p className="text-sm text-gray-600">Funded</p>
            <p className="text-base font-semibold">
              ${project.currentFunding.toFixed(2)}
            </p>
          </div>
        </div>

        <div className="mt-3">
          <div className="w-full bg-gray-200 rounded-full h-2">
            <div
              className={`h-2 rounded-full ${progressClass}`}
              style={{ width: `${project.fundingPercentage}%` }}
            ></div>
          </div>
          <div className="flex justify-between mt-1">
            <span className="text-xs text-gray-600">
              {project.fundingPercentage.toFixed(1)}% Complete
            </span>
            <span className="text-xs text-gray-600">
              ${(project.budget - project.currentFunding).toFixed(2)} Needed
            </span>
          </div>
        </div>
      </div>

      <div className="px-5 py-3 bg-gray-50 flex justify-between">
        <Link
          href={`/projects/${project.id}`}
          className="text-sm font-medium text-blue-600 hover:text-blue-800"
        >
          View Project
        </Link>
        <Link
          href={`/projects/${project.id}/fund`}
          className="text-sm font-medium text-green-600 hover:text-green-800"
        >
          Fund Project
        </Link>
      </div>
    </div>
  );
};

export default ProjectStatusCard;
