/**
 * AgentUpload Debug Test Component
 * This component helps debug the file upload issues
 */

'use client';

import React, { useState } from 'react';

interface TestFile {
  name: string;
  size: number;
  type: string;
  lastModified: number;
}

interface UploadedFile {
  file: File;
  id: string;
  type: 'python' | 'javascript' | 'typescript' | 'text' | 'other';
  status: 'uploading' | 'success' | 'error';
  progress: number;
  error?: string;
}

const AgentUploadDebugTest: React.FC = () => {
  const [testFiles, setTestFiles] = useState<TestFile[]>([]);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [debugLogs, setDebugLogs] = useState<string[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    const logMessage = `[${timestamp}] ${message}`;
    console.log(logMessage);
    setDebugLogs(prev => [...prev, logMessage]);
  };

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) {
      addLog('No files selected');
      return;
    }

    addLog(`Selected ${files.length} file(s)`);
    
    const fileData: TestFile[] = [];
    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      fileData.push({
        name: file.name,
        size: file.size,
        type: file.type,
        lastModified: file.lastModified
      });
      addLog(`File ${i + 1}: ${file.name} (${file.size} bytes, ${file.type})`);
    }
    
    setTestFiles(fileData);
    processFilesDebug(files);
  };

  const processFilesDebug = async (files: FileList) => {
    addLog('Starting file processing...');
    setIsUploading(true);
    setUploadedFiles([]);
    
    try {
      const newFiles: UploadedFile[] = [];
      
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        addLog(`Processing file: ${file.name}`);
        
        const uploadFile: UploadedFile = {
          file,
          id: `file-${Date.now()}-${i}`,
          type: getFileTypeDebug(file),
          status: 'uploading',
          progress: 0
        };
        
        newFiles.push(uploadFile);
        addLog(`Created upload object for ${file.name} with ID: ${uploadFile.id}`);
      }
      
      setUploadedFiles(newFiles);
      addLog(`Set ${newFiles.length} files to uploading state`);
      
      // Simulate upload for each file
      const uploadPromises = newFiles.map((fileObj, index) => {
        return simulateUploadDebug(fileObj, index);
      });
      
      addLog(`Starting ${uploadPromises.length} upload simulations`);
      const results = await Promise.all(uploadPromises);
      addLog(`All uploads completed. Results count: ${results.length}`);
      
      // Update final state
      setUploadedFiles(results);
      addLog('Updated final uploaded files state');
      
      // Callback simulation
      const successFiles = results.filter(f => f.status === 'success');
      addLog(`Calling onFilesUploaded with ${successFiles.length} successful files`);
      
    } catch (error) {
      addLog(`Error during processing: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setIsUploading(false);
      addLog('File processing completed');
    }
  };

  const simulateUploadDebug = (fileObj: UploadedFile, index: number): Promise<UploadedFile> => {
    addLog(`Starting upload simulation for ${fileObj.file.name} (index: ${index})`);
    
    return new Promise((resolve) => {
      let progress = 0;
      const interval = setInterval(() => {
        progress += Math.random() * 25 + 10; // 10-35% increment
        
        if (progress >= 100) {
          progress = 100;
          clearInterval(interval);
          
          const completedFile = {
            ...fileObj,
            progress: 100,
            status: 'success' as const
          };
          
          addLog(`Upload completed for ${fileObj.file.name} (${progress}%)`);
          resolve(completedFile);
        } else {
          addLog(`Upload progress for ${fileObj.file.name}: ${Math.round(progress)}%`);
          
          // Update progress in state (this might be where the issue is)
          setUploadedFiles(prev => 
            prev.map(f => 
              f.id === fileObj.id 
                ? { ...f, progress: Math.round(progress) }
                : f
            )
          );
        }
      }, 300 + Math.random() * 200); // 300-500ms intervals
    });
  };

  const getFileTypeDebug = (file: File): 'python' | 'javascript' | 'typescript' | 'text' | 'other' => {
    const extension = file.name.split('.').pop()?.toLowerCase();
    addLog(`Determining file type for ${file.name}, extension: ${extension}`);
    
    switch (extension) {
      case 'py': return 'python';
      case 'js': return 'javascript';
      case 'ts':
      case 'tsx': return 'typescript';
      case 'txt':
      case 'md': return 'text';
      default: return 'other';
    }
  };

  const clearTest = () => {
    setTestFiles([]);
    setUploadedFiles([]);
    setDebugLogs([]);
    setIsUploading(false);
    addLog('Test cleared');
  };

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <h1 className="text-2xl font-bold mb-6">AgentUpload Debug Test</h1>
      
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* File Input */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">File Upload Test</h2>
          
          <input
            type="file"
            multiple
            accept=".py,.js,.ts,.tsx,.txt,.md,.json"
            onChange={handleFileInput}
            className="block w-full text-sm text-gray-500 file:mr-4 file:py-2 file:px-4 file:rounded-full file:border-0 file:text-sm file:font-semibold file:bg-blue-50 file:text-blue-700 hover:file:bg-blue-100"
          />
          
          <div className="flex space-x-2">
            <button
              onClick={clearTest}
              className="px-4 py-2 bg-gray-500 text-white rounded hover:bg-gray-600"
            >
              Clear Test
            </button>
            <span className={`px-3 py-2 rounded text-sm ${
              isUploading 
                ? 'bg-yellow-100 text-yellow-800' 
                : 'bg-green-100 text-green-800'
            }`}>
              {isUploading ? 'Uploading...' : 'Ready'}
            </span>
          </div>
          
          {/* Test Files Display */}
          {testFiles.length > 0 && (
            <div>
              <h3 className="font-medium mb-2">Selected Files:</h3>
              <div className="space-y-1">
                {testFiles.map((file, index) => (
                  <div key={index} className="text-sm p-2 bg-gray-50 rounded">
                    <div className="font-medium">{file.name}</div>
                    <div className="text-gray-600">{file.size} bytes | {file.type}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
        
        {/* Upload Status */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold">Upload Status</h2>
          
          {uploadedFiles.length > 0 && (
            <div className="space-y-2">
              {uploadedFiles.map((file) => (
                <div key={file.id} className="p-3 border rounded">
                  <div className="flex justify-between items-center">
                    <span className="font-medium">{file.file.name}</span>
                    <span className={`px-2 py-1 rounded text-xs ${
                      file.status === 'success' 
                        ? 'bg-green-100 text-green-800'
                        : file.status === 'error'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-blue-100 text-blue-800'
                    }`}>
                      {file.status}
                    </span>
                  </div>
                  <div className="mt-2">
                    <div className="flex justify-between text-sm mb-1">
                      <span>Progress</span>
                      <span>{file.progress}%</span>
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-2">
                      <div 
                        className="bg-blue-600 h-2 rounded-full transition-all duration-300" 
                        style={{ width: `${file.progress}%` }}
                      />
                    </div>
                  </div>
                  {file.error && (
                    <div className="mt-2 text-sm text-red-600">
                      Error: {file.error}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
      
      {/* Debug Logs */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold mb-4">Debug Logs</h2>
        <div className="bg-gray-900 text-green-400 p-4 rounded font-mono text-sm max-h-96 overflow-y-auto">
          {debugLogs.length === 0 ? (
            <div className="text-gray-500">No logs yet. Upload some files to see debug information.</div>
          ) : (
            debugLogs.map((log, index) => (
              <div key={index} className="mb-1">{log}</div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default AgentUploadDebugTest;