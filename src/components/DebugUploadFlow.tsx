/**
 * Debug Upload Flow Test
 * This component helps debug the upload → configuration flow
 */

'use client';

import React, { useState } from 'react';
import AgentUpload from '@/components/AgentUpload';

interface UploadedFile {
  file: File;
  id: string;
  type: 'python' | 'javascript' | 'typescript' | 'text' | 'other';
  status: 'uploading' | 'success' | 'error';
  progress: number;
  error?: string;
}

const DebugUploadFlow: React.FC = () => {
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [debugLog, setDebugLog] = useState<string[]>([]);

  const addLog = (message: string) => {
    const timestamp = new Date().toLocaleTimeString();
    const logEntry = `[${timestamp}] ${message}`;
    console.log(logEntry);
    setDebugLog(prev => [...prev, logEntry]);
  };

  const handleFilesUploaded = (files: UploadedFile[]) => {
    addLog(`📤 onFilesUploaded callback received with ${files.length} files`);
    files.forEach((file, index) => {
      addLog(`  File ${index + 1}: ${file.file.name} - Status: ${file.status}`);
    });
    
    setUploadedFiles(files);
    addLog(`✅ Updated uploadedFiles state with ${files.length} files`);
  };

  const canProceed = () => {
    const result = uploadedFiles.length > 0 && uploadedFiles.every(f => f.status === 'success');
    addLog(`🔍 canProceed check: ${uploadedFiles.length} files, all success? ${result}`);
    return result;
  };

  const handleContinue = () => {
    addLog(`🚀 Continue button clicked! Ready to proceed to configuration.`);
    alert(`Success! Would proceed to configuration with ${uploadedFiles.length} files.`);
  };

  const clearDebug = () => {
    setUploadedFiles([]);
    setDebugLog([]);
    addLog('🔄 Debug cleared, ready for new test');
  };

  return (
    <div className="max-w-4xl mx-auto p-6">
      <h1 className="text-2xl font-bold mb-6 text-gray-900">
        🔍 Debug Upload → Configuration Flow
      </h1>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upload Section */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-800">Step 1: File Upload</h2>
          
          <AgentUpload
            onFilesUploaded={handleFilesUploaded}
            maxFiles={5}
          />
          
          <div className="mt-4 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <h3 className="font-medium text-blue-900 mb-2">Upload Status</h3>
            {uploadedFiles.length === 0 ? (
              <p className="text-blue-700 text-sm">No files uploaded yet</p>
            ) : (
              <div className="space-y-1">
                {uploadedFiles.map((file, index) => (
                  <div key={file.id} className="text-sm text-blue-800">
                    📁 {file.file.name} - 
                    <span className={`ml-1 px-2 py-1 rounded text-xs ${
                      file.status === 'success' 
                        ? 'bg-green-100 text-green-800'
                        : file.status === 'error'
                        ? 'bg-red-100 text-red-800'
                        : 'bg-yellow-100 text-yellow-800'
                    }`}>
                      {file.status}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Navigation Section */}
        <div className="space-y-4">
          <h2 className="text-lg font-semibold text-gray-800">Step 2: Navigation Test</h2>
          
          <div className="p-4 bg-gray-50 rounded-lg border">
            <div className="flex items-center justify-between mb-4">
              <div>
                <h3 className="font-medium text-gray-900">Uploaded Files Count</h3>
                <p className="text-2xl font-bold text-blue-600">{uploadedFiles.length}</p>
              </div>
              <div>
                <h3 className="font-medium text-gray-900">Can Proceed?</h3>
                <p className={`text-2xl font-bold ${
                  canProceed() ? 'text-green-600' : 'text-red-600'
                }`}>
                  {canProceed() ? '✅ YES' : '❌ NO'}
                </p>
              </div>
            </div>
            
            <div className="space-y-3">
              <button
                onClick={handleContinue}
                disabled={!canProceed()}
                className={`w-full py-3 px-4 rounded-lg font-medium transition-all duration-200 ${
                  canProceed()
                    ? 'bg-blue-600 text-white hover:bg-blue-700 cursor-pointer'
                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                }`}
              >
                {canProceed() ? '🚀 Continue to Configuration' : '⏳ Upload files to continue'}
              </button>
              
              <button
                onClick={clearDebug}
                className="w-full py-2 px-4 bg-gray-500 text-white rounded-lg hover:bg-gray-600 transition-colors"
              >
                🔄 Clear & Reset
              </button>
            </div>
          </div>
          
          <div className="p-4 bg-green-50 rounded-lg border border-green-200">
            <h3 className="font-medium text-green-900 mb-2">Expected Flow</h3>
            <ol className="text-sm text-green-800 space-y-1">
              <li>1. Upload one or more files</li>
              <li>2. Wait for upload progress to complete</li>
              <li>3. Files show "success" status</li>
              <li>4. "Continue to Configuration" button becomes enabled</li>
              <li>5. Click to proceed to next step</li>
            </ol>
          </div>
        </div>
      </div>

      {/* Debug Log */}
      <div className="mt-8">
        <h2 className="text-lg font-semibold text-gray-800 mb-4">🔍 Debug Console</h2>
        <div className="bg-gray-900 text-green-400 p-4 rounded-lg font-mono text-sm max-h-64 overflow-y-auto">
          {debugLog.length === 0 ? (
            <div className="text-gray-500">Waiting for upload activity...</div>
          ) : (
            debugLog.map((log, index) => (
              <div key={index} className="mb-1">{log}</div>
            ))
          )}
        </div>
      </div>
    </div>
  );
};

export default DebugUploadFlow;