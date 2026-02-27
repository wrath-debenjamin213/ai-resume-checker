import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { UploadCloud, FileText, X } from 'lucide-react';

const UploadArea = ({ onSetFile, file }) => {
    const onDrop = useCallback((acceptedFiles) => {
        if (acceptedFiles?.length > 0) {
            onSetFile(acceptedFiles[0]);
        }
    }, [onSetFile]);

    const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
        onDrop,
        accept: {
            'application/pdf': ['.pdf'],
            'application/vnd.openxmlformats-officedocument.wordprocessingml.document': ['.docx'],
            'application/msword': ['.doc']
        },
        maxFiles: 1
    });

    if (file) {
        return (
            <div className="w-full max-w-xl p-6 bg-slate-50 border border-slate-200 rounded-2xl flex items-center justify-between shadow-sm">
                <div className="flex items-center space-x-4">
                    <div className="p-3 bg-white rounded-xl border border-slate-100 shadow-sm">
                        <FileText className="w-6 h-6 text-primary-500" />
                    </div>
                    <div>
                        <p className="font-medium text-slate-800 truncate max-w-[200px] sm:max-w-xs">{file.name}</p>
                        <p className="text-sm text-slate-500">
                            {(file.size / 1024 / 1024).toFixed(2)} MB • Ready to analyze
                        </p>
                    </div>
                </div>
                <button
                    onClick={(e) => {
                        e.stopPropagation();
                        onSetFile(null);
                    }}
                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-50 rounded-full transition-colors"
                    title="Remove file"
                >
                    <X className="w-5 h-5" />
                </button>
            </div>
        );
    }

    return (
        <div className="w-full flex flex-col items-center justify-center space-y-4">
            <div
                {...getRootProps()}
                className={`w-full max-w-xl p-12 text-center rounded-3xl border-2 border-dashed transition-all cursor-pointer flex flex-col items-center justify-center space-y-4 shadow-sm
          ${isDragActive ? 'border-primary-500 bg-primary-50' : 'border-slate-300 hover:border-slate-400 bg-white hover:bg-slate-50'}
          ${isDragReject ? 'border-red-500 bg-red-50' : ''}
        `}
            >
                <input {...getInputProps()} />
                <div className={`p-4 rounded-2xl shadow-sm ${isDragActive ? 'bg-primary-100' : 'bg-slate-50 border border-slate-100'}`}>
                    <UploadCloud className={`w-10 h-10 ${isDragActive ? 'text-primary-600' : 'text-slate-500'}`} />
                </div>
                <div>
                    <p className="text-xl font-bold text-slate-800">
                        {isDragActive ? "Drop resume here..." : "Upload Resume"}
                    </p>
                    <p className="text-slate-500 mt-2 font-medium">
                        Drag & drop or <span className="text-primary-600 underline decoration-primary-300 underline-offset-4">browse files</span>
                    </p>
                </div>
            </div>

            <div className="flex items-center space-x-2 text-sm font-medium text-slate-500 bg-slate-100 px-4 py-2 rounded-full">
                <span>Supported formats: PDF, DOCX</span>
            </div>
        </div>
    );
};

export default UploadArea;
