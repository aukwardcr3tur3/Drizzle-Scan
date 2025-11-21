import { Shield, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FileUploader } from "@/components/file-uploader";
import { StatsDashboard } from "@/components/stats-dashboard";
import { ScanResults } from "@/components/scan-results";
import { RecentScans } from "@/components/recent-scans";
import { InstallationGuide } from "@/components/installation-guide";

export default function Scanner() {
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-16">
            <div className="flex items-center">
              <div className="flex-shrink-0 flex items-center">
                <Shield className="text-security-blue text-2xl mr-3" />
                <span className="text-xl font-bold text-security-dark">Drizzle</span>
                <span className="text-sm text-gray-500 ml-2">v2.1.0</span>
              </div>
            </div>
            <nav className="hidden md:block">
              <div className="ml-10 flex items-baseline space-x-4">
                <a href="#scanner" className="text-security-blue px-3 py-2 rounded-md text-sm font-medium">Scanner</a>
                <a href="#reports" className="text-gray-600 hover:text-security-blue px-3 py-2 rounded-md text-sm font-medium">Reports</a>
                <a href="#tools" className="text-gray-600 hover:text-security-blue px-3 py-2 rounded-md text-sm font-medium">Tools</a>
                <a href="#docs" className="text-gray-600 hover:text-security-blue px-3 py-2 rounded-md text-sm font-medium">Documentation</a>
              </div>
            </nav>
            <div className="flex items-center">
              <Button className="bg-security-blue text-white hover:bg-blue-700">
                <Download className="w-4 h-4 mr-2" />
                Export Report
              </Button>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Quick Stats */}
        <StatsDashboard />

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-8">
          {/* File Uploader */}
          <div className="xl:col-span-1 space-y-6">
            <FileUploader />
            <InstallationGuide />
          </div>

          {/* Scan Results */}
          <div className="xl:col-span-2">
            <ScanResults />
          </div>
        </div>

        {/* Recent Scans */}
        <RecentScans />
      </main>

      {/* Floating Help Button */}
      <div className="fixed bottom-6 right-6">
        <Button size="icon" className="bg-security-blue text-white p-3 rounded-full shadow-lg hover:bg-blue-700">
          <span className="text-lg">?</span>
        </Button>
      </div>
    </div>
  );
}
