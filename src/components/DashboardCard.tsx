import React, { ReactNode } from "react";

interface DashboardCardProps {
  title: string;
  value: string | number | ReactNode;
  icon?: ReactNode;
  color?: "blue" | "green" | "red" | "yellow" | "purple";
}

const DashboardCard: React.FC<DashboardCardProps> = ({
  title,
  value,
  icon,
  color = "blue",
}) => {
  const colorClasses = {
    blue: "bg-blue-50 border-blue-200 text-blue-700",
    green: "bg-green-50 border-green-200 text-green-700",
    red: "bg-red-50 border-red-200 text-red-700",
    yellow: "bg-yellow-50 border-yellow-200 text-yellow-700",
    purple: "bg-purple-50 border-purple-200 text-purple-700",
  };

  const iconColorClasses = {
    blue: "text-blue-500",
    green: "text-green-500",
    red: "text-red-500",
    yellow: "text-yellow-500",
    purple: "text-purple-500",
  };

  return (
    <div className={`rounded-lg border p-4 shadow-sm ${colorClasses[color]}`}>
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-medium text-black">{title}</h3>
        {icon && <div className={`${iconColorClasses[color]}`}>{icon}</div>}
      </div>
      <div className="mt-3 text-2xl font-bold text-black">{value}</div>
    </div>
  );
};

export default DashboardCard;
