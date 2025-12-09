import React, { useState, useEffect } from 'react';
import FileUpload from './components/FileUpload';
import Chat from './components/Chat';
import { initializeChat } from './services/geminiService';
import { getExcelData } from './services/firebase';
import { Loader2 } from 'lucide-react';

const App: React.FC = () => {
  const [isChatReady, setIsChatReady] = useState(false);
  const [initError, setInitError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  // App initialization: Check Firebase for existing data
  useEffect(() => {
    const fetchRemoteData = async () => {
      try {
        const remoteData = await getExcelData();
        if (remoteData) {
          // Data exists on server, initialize chat directly
          await initializeChat(remoteData);
          setIsChatReady(true);
        } else {
          // No data on server, show upload screen (Admin mode)
          setIsChatReady(false);
        }
      } catch (error) {
        console.error("Failed to fetch data from Firebase:", error);
        // If Firebase config is missing or error, we might show upload screen with error
        setInitError("데이터 서버 연결 실패 (Firebase 설정을 확인하세요)");
      } finally {
        setIsLoading(false);
      }
    };

    fetchRemoteData();
  }, []);

  const handleDataLoaded = async (csvData: string) => {
    try {
      // Data is already saved to Firebase in FileUpload component
      // We just need to initialize the chat here
      await initializeChat(csvData);
      setIsChatReady(true);
      setInitError(null);
    } catch (error) {
      console.error(error);
      setInitError("채팅 시스템 초기화에 실패했습니다.");
    }
  };

  const handleReset = () => {
    // Admin action: Go back to upload screen to overwrite data
    setIsChatReady(false);
    setInitError(null);
  };

  if (isLoading) {
    return (
      <div className="min-h-screen bg-slate-100 flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-10 h-10 text-blue-600 animate-spin" />
        <p className="text-slate-500 font-medium text-sm">서버에서 최신 가격 정보를 불러오는 중...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
      {!isChatReady ? (
        <div className="flex-1 flex flex-col">
          <header className="py-6 bg-white shadow-sm z-10">
             <div className="max-w-4xl mx-auto px-6">
               <h1 className="text-2xl font-bold text-slate-900">주식회사 일삶쉼 관광지 챗봇</h1>
               <p className="text-sm text-slate-500 mt-1">관리자 설정 모드 (Firebase 연동)</p>
             </div>
          </header>
          <main className="flex-1">
             <FileUpload onDataLoaded={handleDataLoaded} />
             {initError && (
               <div className="max-w-md mx-auto mt-4 p-4 bg-red-50 text-red-600 rounded-lg text-center text-sm border border-red-100">
                 {initError}
               </div>
             )}
          </main>
          <footer className="py-6 text-center text-slate-400 text-sm">
            <p>© 2024 Jeju Price Assistant. Powered by Gemini & Firebase.</p>
          </footer>
        </div>
      ) : (
        <Chat onReset={handleReset} />
      )}
    </div>
  );
};

export default App;