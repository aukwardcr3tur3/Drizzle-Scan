import { useQuery } from "@tanstack/react-query";
import { Bug, AlertTriangle, Shield, Clock } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface Stats {
  critical: number;
  high: number;
  completed: number;
  avgTime: string;
}

export function StatsDashboard() {
  const { data: stats, isLoading } = useQuery<Stats>({
    queryKey: ["/api/stats"],
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
        {[...Array(4)].map((_, i) => (
          <Card key={i} className="p-6">
            <div className="animate-pulse">
              <div className="flex items-center">
                <div className="w-8 h-8 bg-gray-300 rounded mr-4"></div>
                <div className="space-y-2">
                  <div className="h-4 bg-gray-300 rounded w-20"></div>
                  <div className="h-6 bg-gray-300 rounded w-12"></div>
                </div>
              </div>
            </div>
          </Card>
        ))}
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
      <Card className="p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <Bug className="text-alert-red text-2xl" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">Critical Vulnerabilities</p>
            <p className="text-2xl font-semibold text-gray-900">{stats?.critical || 0}</p>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <AlertTriangle className="text-warning-orange text-2xl" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">High Risk</p>
            <p className="text-2xl font-semibold text-gray-900">{stats?.high || 0}</p>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <Shield className="text-success-green text-2xl" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">Scans Completed</p>
            <p className="text-2xl font-semibold text-gray-900">{stats?.completed || 0}</p>
          </div>
        </div>
      </Card>

      <Card className="p-6">
        <div className="flex items-center">
          <div className="flex-shrink-0">
            <Clock className="text-security-blue text-2xl" />
          </div>
          <div className="ml-4">
            <p className="text-sm font-medium text-gray-600">Avg Scan Time</p>
            <p className="text-2xl font-semibold text-gray-900">{stats?.avgTime || "0min"}</p>
          </div>
        </div>
      </Card>
    </div>
  );
}
