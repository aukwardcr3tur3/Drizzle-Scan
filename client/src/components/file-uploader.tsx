import { useState, useCallback } from "react";
import { useDropzone } from "react-dropzone";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { CloudUpload, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Progress } from "@/components/ui/progress";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";

interface ScanConfig {
  static: boolean;
  dynamic: boolean;
  reverse: boolean;
  fuzzing: boolean;
}

interface UploadProgress {
  filename: string;
  progress: number;
  size: number;
  uploaded: number;
}

export function FileUploader() {
  const [scanConfig, setScanConfig] = useState<ScanConfig>({
    static: true,
    dynamic: true,
    reverse: false,
    fuzzing: true,
  });
  const [uploadProgress, setUploadProgress] = useState<UploadProgress | null>(null);
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('file', file);
      
      const scanTypes: string[] = [];
      if (scanConfig.static) scanTypes.push('static');
      if (scanConfig.dynamic) scanTypes.push('dynamic');
      if (scanConfig.reverse) scanTypes.push('reverse_engineering');
      if (scanConfig.fuzzing) scanTypes.push('fuzzing');
      
      formData.append('scanTypes', JSON.stringify(scanTypes));

      const response = await apiRequest('POST', '/api/scans/upload', formData);
      return response.json();
    },
    onSuccess: (data) => {
      setUploadProgress(null);
      queryClient.invalidateQueries({ queryKey: ['/api/scans'] });
      queryClient.invalidateQueries({ queryKey: ['/api/stats'] });
      toast({
        title: "Upload Successful",
        description: `Scan started for ${data.filename}`,
      });
    },
    onError: (error) => {
      setUploadProgress(null);
      toast({
        title: "Upload Failed",
        description: error.message,
        variant: "destructive",
      });
    },
  });

  const onDrop = useCallback((acceptedFiles: File[]) => {
    const file = acceptedFiles[0];
    if (!file) return;

    // Simulate upload progress
    setUploadProgress({
      filename: file.name,
      progress: 0,
      size: file.size,
      uploaded: 0,
    });

    // Simulate progress updates
    const progressInterval = setInterval(() => {
      setUploadProgress(prev => {
        if (!prev) return null;
        const newProgress = Math.min(prev.progress + Math.random() * 15, 100);
        const newUploaded = (newProgress / 100) * prev.size;
        
        if (newProgress >= 100) {
          clearInterval(progressInterval);
          // Start actual upload
          uploadMutation.mutate(file);
        }
        
        return {
          ...prev,
          progress: newProgress,
          uploaded: newUploaded,
        };
      });
    }, 200);

  }, [uploadMutation]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    onDrop,
    accept: {
      'application/vnd.android.package-archive': ['.apk'],
      'application/octet-stream': ['.ipa', '.exe'],
      'application/zip': ['.zip'],
      'application/java-archive': ['.jar'],
    },
    maxSize: 100 * 1024 * 1024, // 100MB
    multiple: false,
  });

  const formatBytes = (bytes: number) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Upload Application</CardTitle>
        <p className="text-sm text-gray-500">APK, IPA, EXE, or source code (up to 100MB)</p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* File Drop Zone */}
        <div
          {...getRootProps()}
          className={`border-2 border-dashed rounded-lg p-8 text-center cursor-pointer transition-colors ${
            isDragActive 
              ? 'border-security-blue bg-blue-50' 
              : 'border-gray-300 hover:border-security-blue'
          }`}
        >
          <input {...getInputProps()} />
          <CloudUpload className="text-4xl text-gray-400 mb-4 mx-auto" />
          <p className="text-lg text-gray-600 mb-2">Drop files here or click to upload</p>
          <p className="text-sm text-gray-500">Supports: APK, IPA, EXE, ZIP, JAR</p>
        </div>

        {/* Upload Progress */}
        {uploadProgress && (
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-medium text-gray-700">{uploadProgress.filename}</span>
              <span className="text-xs text-gray-500">{Math.round(uploadProgress.progress)}%</span>
            </div>
            <Progress value={uploadProgress.progress} className="mb-1" />
            <p className="text-xs text-gray-500">
              Uploading... {formatBytes(uploadProgress.uploaded)} / {formatBytes(uploadProgress.size)}
            </p>
          </div>
        )}

        {/* Start Scan Button */}
        <Button 
          className="w-full bg-security-blue hover:bg-blue-700" 
          disabled={uploadMutation.isPending}
        >
          <Search className="w-4 h-4 mr-2" />
          {uploadMutation.isPending ? 'Starting Scan...' : 'Start Security Scan'}
        </Button>

        {/* Scan Configuration */}
        <div>
          <h4 className="text-sm font-medium text-gray-900 mb-3">Scan Configuration</h4>
          <div className="space-y-3">
            <label className="flex items-center space-x-2">
              <Checkbox 
                checked={scanConfig.static}
                onCheckedChange={(checked) => 
                  setScanConfig(prev => ({ ...prev, static: !!checked }))
                }
              />
              <span className="text-sm text-gray-700">Static Analysis</span>
            </label>
            <label className="flex items-center space-x-2">
              <Checkbox 
                checked={scanConfig.dynamic}
                onCheckedChange={(checked) => 
                  setScanConfig(prev => ({ ...prev, dynamic: !!checked }))
                }
              />
              <span className="text-sm text-gray-700">Dynamic Analysis</span>
            </label>
            <label className="flex items-center space-x-2">
              <Checkbox 
                checked={scanConfig.reverse}
                onCheckedChange={(checked) => 
                  setScanConfig(prev => ({ ...prev, reverse: !!checked }))
                }
              />
              <span className="text-sm text-gray-700">Reverse Engineering</span>
            </label>
            <label className="flex items-center space-x-2">
              <Checkbox 
                checked={scanConfig.fuzzing}
                onCheckedChange={(checked) => 
                  setScanConfig(prev => ({ ...prev, fuzzing: !!checked }))
                }
              />
              <span className="text-sm text-gray-700">Memory Corruption Fuzzing</span>
            </label>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
