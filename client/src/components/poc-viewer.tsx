import { Download, Image } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { type Vulnerability } from "@shared/schema";

interface PocViewerProps {
  vulnerability: Vulnerability;
}

export function PocViewer({ vulnerability }: PocViewerProps) {
  const downloadPoc = (language: string) => {
    const script = vulnerability.pocScript || '';
    const filename = `${vulnerability.title.toLowerCase().replace(/\s+/g, '_')}_poc.${language === 'python' ? 'py' : 'sh'}`;
    
    const blob = new Blob([script], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Proof of Concept</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-3">Screenshot Evidence</h4>
            <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center bg-gray-50">
              <Image className="text-gray-400 text-3xl mb-2 mx-auto" />
              <p className="text-sm text-gray-500">{vulnerability.title} Demo Screenshot</p>
              <p className="text-xs text-gray-400 mt-1">Captured during dynamic analysis</p>
            </div>
          </div>
          <div>
            <h4 className="text-sm font-semibold text-gray-900 mb-3">Exploit Script</h4>
            <div className="bg-gray-900 text-green-400 p-4 rounded-lg text-xs font-mono h-32 overflow-y-auto">
              <div className="text-gray-400"># {vulnerability.title} POC</div>
              <pre className="whitespace-pre-wrap">{vulnerability.pocScript}</pre>
            </div>
            <div className="mt-2 flex space-x-2">
              <Button 
                size="sm" 
                className="text-xs bg-security-blue text-white hover:bg-blue-700"
                onClick={() => downloadPoc('python')}
              >
                <Download className="w-3 h-3 mr-1" />
                Download Python
              </Button>
              <Button 
                size="sm" 
                className="text-xs bg-success-green text-white hover:bg-green-700"
                onClick={() => downloadPoc('bash')}
              >
                <Download className="w-3 h-3 mr-1" />
                Download Bash
              </Button>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
