'use client';

import React, { useState, useCallback, useRef, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Upload,
  File,
  FileText,
  Code,
  AlertCircle,
  CheckCircle,
  X,
  Loader2
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface UploadedFile {
  file: File;
  id: string;
  type: 'python' | 'javascript' | 'typescript' | 'text' | 'other';
  status: 'uploading' | 'success' | 'error';
  progress: number;
  error?: string;
}

interface AgentUploadProps {
  onFilesUploaded: (files: UploadedFile[]) => void;
  maxFiles?: number;
  className?: string;
}

const AgentUpload: React.FC<AgentUploadProps> = ({
  onFilesUploaded,
  maxFiles = 10,
  className
}) => {
  const [isDragOver, setIsDragOver] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState<UploadedFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Handle callback when files are successfully uploaded
  useEffect(() => {
    if (!isUploading && uploadedFiles.length > 0) {
      const successfulFiles = uploadedFiles.filter(f => f.status === 'success');
      if (successfulFiles.length > 0) {
        onFilesUploaded(successfulFiles);
      }
    }
  }, [uploadedFiles, isUploading, onFilesUploaded]);

  const getFileType = (file: File): UploadedFile['type'] => {
    const extension = file.name.split('.').pop()?.toLowerCase();
    switch (extension) {
      case 'py':
        return 'python';
      case 'js':
        return 'javascript';
      case 'ts':
      case 'tsx':
        return 'typescript';
      case 'txt':
      case 'md':
      case 'json':
        return 'text';
      default:
        return 'other';
    }
  };

  const getFileIcon = (type: UploadedFile['type']) => {
    switch (type) {
      case 'python':
      case 'javascript':
      case 'typescript':
        return Code;
      case 'text':
        return FileText;
      default:
        return File;
    }
  };

  const validateFile = (file: File): { valid: boolean; error?: string } => {
    const allowedExtensions = ['py', 'js', 'ts', 'tsx', 'txt', 'md', 'json'];
    const maxSize = 10 * 1024 * 1024; // 10MB
    
    const extension = file.name.split('.').pop()?.toLowerCase();
    
    if (!extension || !allowedExtensions.includes(extension)) {
      return {
        valid: false,
        error: 'File type not supported. Please upload .py, .js, .ts, .txt, or .json files.'
      };
    }
    
    if (file.size > maxSize) {
      return {
        valid: false,
        error: 'File size exceeds 10MB limit.'
      };
    }
    
    return { valid: true };
  };

  const simulateUpload = async (file: File, fileId: string): Promise<UploadedFile> => {
    const fileType = getFileType(file);
    
    const uploadedFile: UploadedFile = {
      file,
      id: fileId,
      type: fileType,
      status: 'uploading',
      progress: 0
    };

    // Simulate upload progress
    return new Promise((resolve) => {
      const interval = setInterval(() => {
        uploadedFile.progress += Math.random() * 30;
        
        if (uploadedFile.progress >= 100) {
          uploadedFile.progress = 100;
          uploadedFile.status = 'success';
          clearInterval(interval);
          resolve(uploadedFile);
        }
        
        setUploadedFiles(prev => 
          prev.map(f => f.id === fileId ? { ...uploadedFile } : f)
        );
      }, 200 + Math.random() * 300);
    });
  };

  const processFiles = async (files: FileList) => {
    if (files.length === 0) return;
    
    setIsUploading(true);
    
    const newFiles: UploadedFile[] = [];
    
    for (let i = 0; i < Math.min(files.length, maxFiles); i++) {
      const file = files[i];
      const validation = validateFile(file);
      
      if (!validation.valid) {
        const errorFile: UploadedFile = {
          file,
          id: Math.random().toString(36).substring(2),
          type: getFileType(file),
          status: 'error',
          progress: 0,
          error: validation.error
        };
        newFiles.push(errorFile);
      } else {
        const uploadingFile: UploadedFile = {
          file,
          id: Math.random().toString(36).substring(2),
          type: getFileType(file),
          status: 'uploading',
          progress: 0
        };
        newFiles.push(uploadingFile);
      }
    }
    
    setUploadedFiles(prev => [...prev, ...newFiles]);
    
    // Process valid files
    const validFiles = newFiles.filter(f => f.status === 'uploading');
    const uploadPromises = validFiles.map(f => simulateUpload(f.file, f.id));
    
    try {
      const uploadResults = await Promise.all(uploadPromises);
      setIsUploading(false);
      
      // Update the uploaded files with the results
      setUploadedFiles(prev => {
        const updated = prev.map(file => {
          const result = uploadResults.find(r => r.id === file.id);
          return result ? result : file;
        });
        return updated;
      });
      
    } catch (error) {
      console.error('Upload error:', error);
      setIsUploading(false);
    }
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    
    if (e.dataTransfer.files) {
      processFiles(e.dataTransfer.files);
    }
  }, []);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
  }, []);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files) {
      processFiles(e.target.files);
    }
  };

  const removeFile = (fileId: string) => {
    setUploadedFiles(prev => prev.filter(f => f.id !== fileId));
  };

  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 B';
    const k = 1024;
    const sizes = ['B', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(1))} ${sizes[i]}`;
  };

  return (
    <div className={cn("space-y-6", className)}>
      {/* Upload Zone */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
        className={cn(
          "relative border-2 border-dashed rounded-xl p-8 text-center transition-all duration-300",
          isDragOver
            ? "border-blue-400 bg-blue-50"
            : "border-gray-300 hover:border-gray-400"
        )}
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
      >
        <input
          ref={fileInputRef}
          type="file"
          multiple
          accept=".py,.js,.ts,.tsx,.txt,.md,.json"
          onChange={handleFileSelect}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
        />
        
        <motion.div
          animate={isDragOver ? { scale: 1.05 } : { scale: 1 }}
          transition={{ duration: 0.2 }}
        >
          <Upload className={cn(
            "w-12 h-12 mx-auto mb-4 transition-colors duration-300",
            isDragOver ? "text-blue-500" : "text-gray-400"
          )} />
          
          <h3 className="text-lg font-semibold text-gray-900 mb-2">
            {isDragOver ? 'Drop files here' : 'Upload your agent files'}
          </h3>
          
          <p className="text-gray-500 mb-4">
            Drag & drop your Python, JavaScript, or TypeScript files here, or click to browse
          </p>
          
          <div className="text-sm text-gray-400">
            Supported formats: .py, .js, .ts, .txt, .json • Max 10MB per file
          </div>
        </motion.div>
      </motion.div>

      {/* Uploaded Files List */}
      <AnimatePresence>
        {uploadedFiles.length > 0 && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            transition={{ duration: 0.3 }}
            className="space-y-3"
          >
            <h4 className="text-sm font-medium text-gray-900">
              Uploaded Files ({uploadedFiles.length})
            </h4>
            
            {uploadedFiles.map((file) => {
              const Icon = getFileIcon(file.type);
              
              return (
                <motion.div
                  key={file.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  exit={{ opacity: 0, x: -20 }}
                  transition={{ duration: 0.3 }}
                  className="flex items-center p-4 bg-white border border-gray-200 rounded-lg"
                >
                  <div className={cn(
                    "p-2 rounded-lg mr-4",
                    file.status === 'success' && "bg-green-100",
                    file.status === 'error' && "bg-red-100",
                    file.status === 'uploading' && "bg-blue-100"
                  )}>
                    {file.status === 'uploading' ? (
                      <Loader2 className="w-5 h-5 text-blue-600 animate-spin" />
                    ) : file.status === 'success' ? (
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    ) : file.status === 'error' ? (
                      <AlertCircle className="w-5 h-5 text-red-600" />
                    ) : (
                      <Icon className="w-5 h-5 text-gray-600" />
                    )}
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center justify-between mb-1">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {file.file.name}
                      </p>
                      <div className="flex items-center space-x-2">
                        <span className="text-xs text-gray-500">
                          {formatFileSize(file.file.size)}
                        </span>
                        <button
                          onClick={() => removeFile(file.id)}
                          className="p-1 text-gray-400 hover:text-gray-600 transition-colors duration-200"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                    
                    {file.status === 'uploading' && (
                      <div className="w-full bg-gray-200 rounded-full h-2">
                        <motion.div
                          className="bg-blue-600 h-2 rounded-full"
                          style={{ width: `${file.progress}%` }}
                          transition={{ duration: 0.3 }}
                        />
                      </div>
                    )}
                    
                    {file.status === 'error' && file.error && (
                      <p className="text-xs text-red-600 mt-1">{file.error}</p>
                    )}
                    
                    {file.status === 'success' && (
                      <p className="text-xs text-green-600 mt-1">Upload complete</p>
                    )}
                  </div>
                </motion.div>
              );
            })}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default AgentUpload;