import React, { useCallback, useState } from 'react';
import { Upload, FileSpreadsheet, Loader2, AlertCircle, CloudUpload } from 'lucide-react';
import { parseExcelToCSV } from '../utils/excel';
import { saveExcelData } from '../services/firebase';

interface FileUploadProps {
  onDataLoaded: (csvData: string) => void;
}

const FileUpload: React.FC<FileUploadProps> = ({ onDataLoaded }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const processFile = async (file: File) => {
    if (!file.name.endsWith('.xlsx') && !file.name.endsWith('.xls')) {
      setError("엑셀 파일(.xlsx, .xls)만 업로드 가능합니다.");
      return;
    }

    setIsProcessing(true);
    setError(null);

    try {
      // 1. Parse Excel to CSV locally
      const csvData = await parseExcelToCSV(file);
      if (!csvData || csvData.length < 10) {
        throw new Error("파일 내용이 비어있거나 유효하지 않습니다.");
      }

      // 2. Upload to Firebase Firestore
      await saveExcelData(csvData);

      // 3. Update App State
      onDataLoaded(csvData);
    } catch (err: any) {
      console.error(err);
      if (err.code === 'permission-denied') {
        setError("서버 저장 권한이 없습니다. Firebase 규칙을 확인해주세요.");
      } else if (err.code === 'unavailable' || err.message?.includes('API_KEY')) {
        setError("서버 연결 실패. Firebase 설정(API Key)을 확인해주세요.");
      } else {
        setError("파일 처리 또는 서버 저장 중 오류가 발생했습니다.");
      }
    } finally {
      setIsProcessing(false);
    }
  };

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      processFile(files[0]);
    }
  }, []);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      processFile(e.target.files[0]);
    }
  };

  return (
    <div className="flex flex-col items-center justify-center min-h-[60vh] p-4">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-xl p-8 text-center border border-slate-100">
        <div className="mb-6 flex justify-center">
          <div className="bg-slate-100 p-4 rounded-full relative">
            <FileSpreadsheet className="w-12 h-12 text-slate-600" />
            <div className="absolute -bottom-1 -right-1 bg-blue-600 rounded-full p-1.5 border-2 border-white">
              <CloudUpload className="w-4 h-4 text-white" />
            </div>
          </div>
        </div>
        
        <h2 className="text-2xl font-bold text-slate-800 mb-2">
          관리자 데이터 업로드
        </h2>
        <p className="text-slate-500 mb-8 text-sm">
          관광지 제휴 엑셀 파일을 업로드하면<br/>
          <span className="font-semibold text-blue-600">모든 사용자</span>에게 즉시 반영됩니다.
        </p>

        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          className={`
            relative border-2 border-dashed rounded-xl p-8 transition-all duration-200 ease-in-out
            ${isDragging 
              ? 'border-blue-500 bg-blue-50 scale-[1.02]' 
              : 'border-slate-300 hover:border-blue-400 hover:bg-slate-50'
            }
          `}
        >
          {isProcessing ? (
            <div className="flex flex-col items-center py-4">
              <Loader2 className="w-8 h-8 text-blue-500 animate-spin mb-3" />
              <p className="text-sm text-slate-600 font-medium">서버에 데이터를 동기화 중...</p>
            </div>
          ) : (
            <>
              <input
                type="file"
                accept=".xlsx, .xls"
                onChange={handleFileInput}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
              />
              <div className="flex flex-col items-center pointer-events-none">
                <Upload className={`w-8 h-8 mb-3 ${isDragging ? 'text-blue-600' : 'text-slate-400'}`} />
                <p className="text-sm font-medium text-slate-700">
                  클릭하여 업로드 또는 파일 드래그
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  XLSX, XLS 형식 지원
                </p>
              </div>
            </>
          )}
        </div>

        {error && (
          <div className="mt-6 flex items-center justify-center gap-2 text-red-500 bg-red-50 p-3 rounded-lg text-sm">
            <AlertCircle className="w-4 h-4 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default FileUpload;