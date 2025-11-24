import React from "react";
import { Badge } from "@/components/ui/badge";
import { Crown } from "lucide-react";

export default function FeatureBadge({ plan = "pro", className = "" }) {
  const planColors = {
    pro: "bg-gradient-to-r from-blue-600 to-blue-500",
    entreprise: "bg-gradient-to-r from-purple-600 to-purple-500"
  };

  const planLabels = {
    pro: "Pro",
    entreprise: "Entreprise"
  };

  return (
    <Badge className={`${planColors[plan]} text-white ${className}`}>
      <Crown className="w-3 h-3 mr-1" />
      {planLabels[plan]}
    </Badge>
  );
}