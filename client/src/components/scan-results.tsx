import { useQuery } from "@tanstack/react-query";
import { RotateCcw, ArrowRight } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { VulnerabilityCard } from "./vulnerability-card";
import { PocViewer } from "./poc-viewer";
import { type Scan, type Vulnerability } from "@shared/schema";

export function ScanResults() {
  const { data: scans } = useQuery<Scan[]>({
    queryKey: ["/api/scans"],
  });

  const { data: vulnerabilities } = useQuery<Vulnerability[]>({
    queryKey: ["/api/scans", scans?.[0]?.id, "vulnerabilities"],
    enabled: !!scans?.[0]?.id,
  });

  const latestScan = scans?.[0];
  const vulnSummary = vulnerabilities?.reduce(
    (acc, vuln) => {
      acc[vuln.severity as keyof typeof acc]++;
      return acc;
    },
    { critical: 0, high: 0, medium: 0, low: 0 }
  ) || { critical: 0, high: 0, medium: 0, low: 0 };

  const getScanStatusColor = (status: string) => {
    switch (status) {
      case 'completed': return 'text-success-green';
      case 'scanning': return 'text-warning-orange';
      case 'failed': return 'text-alert-red';
      default: return 'text-gray-500';
    }
  };

  const getScanStatusText = (status: string) => {
    switch (status) {
      case 'completed': return 'Scan Complete';
      case 'scanning': return 'Scanning...';
      case 'failed': return 'Scan Failed';
      default: return 'Pending';
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle>Vulnerability Analysis</CardTitle>
            <div className="flex items-center space-x-2">
              <div className="flex items-center text-sm text-gray-500">
                <div className={`w-2 h-2 rounded-full mr-2 ${
                  latestScan?.status === 'completed' ? 'bg-success-green' : 
                  latestScan?.status === 'scanning' ? 'bg-warning-orange' : 'bg-gray-400'
                }`}></div>
                <span className={getScanStatusColor(latestScan?.status || '')}>
                  {getScanStatusText(latestScan?.status || '')}
                </span>
              </div>
              <Button variant="ghost" size="icon">
                <RotateCcw className="h-4 w-4" />
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent>
          {/* Vulnerability Summary */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-alert-red rounded-full mr-3"></div>
                <div>
                  <p className="text-sm text-red-600">Critical</p>
                  <p className="text-2xl font-bold text-red-900">{vulnSummary.critical}</p>
                </div>
              </div>
            </div>
            <div className="bg-orange-50 border border-orange-200 rounded-lg p-4">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-warning-orange rounded-full mr-3"></div>
                <div>
                  <p className="text-sm text-orange-600">High</p>
                  <p className="text-2xl font-bold text-orange-900">{vulnSummary.high}</p>
                </div>
              </div>
            </div>
            <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
              <div className="flex items-center">
                <div className="w-3 h-3 bg-yellow-600 rounded-full mr-3"></div>
                <div>
                  <p className="text-sm text-yellow-600">Medium</p>
                  <p className="text-2xl font-bold text-yellow-900">{vulnSummary.medium}</p>
                </div>
              </div>
            </div>
          </div>

          {/* Vulnerability List */}
          <div className="space-y-4">
            {vulnerabilities?.slice(0, 3).map((vulnerability) => (
              <VulnerabilityCard key={vulnerability.id} vulnerability={vulnerability} />
            ))}
          </div>

          {vulnerabilities && vulnerabilities.length > 3 && (
            <div className="mt-6 text-center">
              <Button variant="ghost" className="text-security-blue hover:text-blue-700">
                View All Vulnerabilities ({vulnerabilities.length} total) <ArrowRight className="ml-1 h-4 w-4" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      {/* POC Viewer */}
      {vulnerabilities?.[0] && <PocViewer vulnerability={vulnerabilities[0]} />}
    </div>
  );
}
