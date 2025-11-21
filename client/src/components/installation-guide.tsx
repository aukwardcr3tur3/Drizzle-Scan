import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";

export function InstallationGuide() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Quick Setup</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-2">Installation</h4>
            <div className="bg-gray-900 text-green-400 p-3 rounded-md text-sm font-mono">
              <div>pip install drizzle-security</div>
              <div>drizzle --setup</div>
            </div>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-2">Usage</h4>
            <div className="bg-gray-900 text-green-400 p-3 rounded-md text-sm font-mono">
              drizzle scan app.apk
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
