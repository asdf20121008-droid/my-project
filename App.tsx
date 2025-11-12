
import React, { useState, useCallback, useEffect } from 'react';
import ReportForm from './components/ReportForm';
import ReportResult from './components/ReportResult';
import IntroScreen from './components/IntroScreen';
import PoliceReportConsent from './components/PoliceReportConsent';
import AuthView from './components/AuthView';
import CounselorView from './components/CounselorView';
import EmergencyCallView from './components/EmergencyCallView';
import DiaryView from './components/DiaryView';
import Header from './components/Header';
import HomeView from './components/HomeView';
import HelpView from './components/HelpView';
import SideNavBar from './components/SideNavBar';
import ReportListView from './components/ReportListView';
import BottomNavBar from './components/BottomNavBar';
import { analyzeReport } from './services/geminiService';
import { GoogleGenAI } from "@google/genai";
import { User } from "firebase/auth";
import type { Chat } from "@google/genai";
import type { ReportData, AnalysisResult, DiaryEntry, SubmittedReport } from './types';
import ShieldCheckIcon from './components/icons/ShieldCheckIcon';

type ReportViewState = 'intro' | 'form' | 'result' | 'policeConsent' | 'policeReported';
export type ActiveTab = 'home' | 'report' | 'reportHistory' | 'counselor' | 'diary' | 'emergency';

export interface CounselorMessage {
    id: string;
    role: 'user' | 'model';
    text: string;
}

export interface UserLocation {
    latitude: number;
    longitude: number;
}

// Assuming process.env.API_KEY is available
const ai = new GoogleGenAI({ apiKey: process.env.API_KEY as string });

const App: React.FC = () => {
    const [currentUser, setCurrentUser] = useState<User | null>(null);
    const [activeTab, setActiveTab] = useState<ActiveTab>('home');
    const [isSideNavOpen, setIsSideNavOpen] = useState<boolean>(false);
    
    // Report tab state
    const [reportView, setReportView] = useState<ReportViewState>('intro');
    const [isLoading, setIsLoading] = useState<boolean>(false);
    const [isHelpViewOpen, setIsHelpViewOpen] = useState<boolean>(false);
    const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
    const [error, setError] = useState<string | null>(null);
    const [submittedReports, setSubmittedReports] = useState<SubmittedReport[]>([]);
    const [selectedReport, setSelectedReport] = useState<SubmittedReport | null>(null);

    // Counselor tab state
    const [isCounselorStarted, setIsCounselorStarted] = useState<boolean>(false);
    const [counselorTraits, setCounselorTraits] = useState<string[]>([]);
    const [counselorChat, setCounselorChat] = useState<Chat | null>(null);
    const [counselorMessages, setCounselorMessages] = useState<CounselorMessage[]>([]);
    const [isAiThinking, setIsAiThinking] = useState<boolean>(false);
    const [hasPreviousCounselorSession, setHasPreviousCounselorSession] = useState<boolean>(false);
    
    // Diary state
    const [diaryEntries, setDiaryEntries] = useState<DiaryEntry[]>([]);

    // Location state
    const [userAddress, setUserAddress] = useState<string | null>(null);
    const [locationError, setLocationError] = useState<string | null>(null);

    // --- Auth Handlers ---
    const handleAuthSuccess = (user: User) => {
        setCurrentUser(user);
        setActiveTab('home');
    };

    const handleLogout = () => {
        setCurrentUser(null);
    };

    // --- Sidenav Handlers ---
    const handleMenuClick = useCallback(() => {
        setIsSideNavOpen(true);
    }, []);

    const handleCloseSideNav = useCallback(() => {
        setIsSideNavOpen(false);
    }, []);

    // --- Help View Handlers ---
    const handleOpenHelpView = useCallback(() => {
        setIsHelpViewOpen(true);
    }, []);

    const handleCloseHelpView = useCallback(() => {
        setIsHelpViewOpen(false);
    }, []);

    // --- Diary Handlers ---
    useEffect(() => {
        try {
            const savedEntries = localStorage.getItem('mind-diary-entries');
            if (savedEntries) {
                setDiaryEntries(JSON.parse(savedEntries));
            }
        } catch (error) {
            console.error("Failed to load diary entries from localStorage", error);
        }
    }, []);

    useEffect(() => {
        try {
            localStorage.setItem('mind-diary-entries', JSON.stringify(diaryEntries));
        } catch (error) {
            console.error("Failed to save diary entries to localStorage", error);
        }
    }, [diaryEntries]);
    
    // --- Report Persistence ---
    useEffect(() => {
        try {
            const savedReports = localStorage.getItem('submitted-reports');
            if (savedReports) {
                setSubmittedReports(JSON.parse(savedReports));
            }
        } catch (error) {
            console.error("Failed to load reports from localStorage", error);
        }
    }, []);

    useEffect(() => {
        try {
            localStorage.setItem('submitted-reports', JSON.stringify(submittedReports));
        } catch (error) {
            console.error("Failed to save reports to localStorage", error);
        }
    }, [submittedReports]);


    // --- Counselor Session Persistence ---
    useEffect(() => {
        const savedSession = localStorage.getItem('counselor-session');
        if (savedSession) {
            setHasPreviousCounselorSession(true);
        }
    }, []);

    useEffect(() => {
        if (isCounselorStarted && counselorMessages.length > 0) {
            const sessionData = {
                messages: counselorMessages,
                traits: counselorTraits,
            };
            localStorage.setItem('counselor-session', JSON.stringify(sessionData));
            setHasPreviousCounselorSession(true);
        }
    }, [counselorMessages, counselorTraits, isCounselorStarted]);


    const handleSaveDiaryEntry = useCallback((entry: DiaryEntry) => {
        const existingIndex = diaryEntries.findIndex(e => e.id === entry.id);
        if (existingIndex > -1) {
            const newEntries = [...diaryEntries];
            newEntries[existingIndex] = { ...entry, date: new Date().toISOString() };
            setDiaryEntries(newEntries);
        } else {
            setDiaryEntries([entry, ...diaryEntries]);
        }
    }, [diaryEntries]);

    const handleDeleteDiaryEntry = useCallback((id: string) => {
        setDiaryEntries(diaryEntries.filter(e => e.id !== id));
    }, [diaryEntries]);

    // --- Location Handler ---
    useEffect(() => {
        if (navigator.geolocation) {
            navigator.geolocation.getCurrentPosition(
                (position) => {
                    const coords = {
                        latitude: position.coords.latitude,
                        longitude: position.coords.longitude,
                    };
                    setLocationError(null);

                    // Reverse Geocode to get address
                    const fetchAddress = async () => {
                        try {
                            const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${coords.latitude}&lon=${coords.longitude}&accept-language=ko`);
                            if (!response.ok) throw new Error('Reverse geocoding API request failed');
                            const data = await response.json();
                            setUserAddress(data.display_name || '주소 정보를 가져올 수 없습니다.');
                        } catch (error) {
                            console.error("Reverse geocoding error:", error);
                            setUserAddress('주소 정보를 가져올 수 없습니다. 네트워크 연결을 확인해주세요.');
                        }
                    };

                    fetchAddress();
                },
                (error) => {
                    console.error("Error getting location on initial load:", error);
                    setLocationError("위치 정보를 가져올 수 없습니다. 브라우저의 위치 정보 권한을 확인해주세요.");
                },
                { enableHighAccuracy: true, timeout: 10000, maximumAge: 0 }
            );
        } else {
            setLocationError("이 브라우저에서는 위치 정보를 지원하지 않습니다.");
        }
    }, []);


    // --- Report Handlers ---
    const handleStart = useCallback(() => {
        setReportView('form');
        setError(null);
        setAnalysisResult(null);
    }, []);
    
    const handleReset = useCallback(() => {
        setReportView('intro');
        setError(null);
        setAnalysisResult(null);
        setSelectedReport(null);
    }, []);

    const handleSubmit = useCallback(async (data: ReportData) => {
        setIsLoading(true);
        setError(null);
        try {
            const result = await analyzeReport(data);
            const newReport: SubmittedReport = {
                id: `report-${Date.now()}`,
                status: 'submitted',
                submittedAt: new Date().toISOString(),
                reportData: data,
                analysisResult: result,
            };
            setSubmittedReports(prev => [newReport, ...prev]);

            setAnalysisResult(result);
            setReportView('result');
        } catch (err: unknown) {
            if (err instanceof Error) {
                setError(err.message);
            } else {
                setError("알 수 없는 오류가 발생했습니다.");
            }
             setReportView('form');
        } finally {
            setIsLoading(false);
        }
    }, []);
    
    const handlePoliceReport = useCallback(() => {
        setReportView('policeConsent');
    }, []);

    const handlePoliceReportConfirm = useCallback(() => {
        setReportView('policeReported');
    }, []);
    
    const handleCancelReport = useCallback((reportId: string) => {
        if (window.confirm("정말로 이 제보를 취소하시겠습니까? 이 작업은 되돌릴 수 없습니다.")) {
            setSubmittedReports(prevReports => 
                prevReports.map(report => 
                    report.id === reportId ? { ...report, status: 'cancelled' } : report
                )
            );
        }
    }, []);

    const handleViewReportDetails = useCallback((report: SubmittedReport) => {
        setSelectedReport(report);
    }, []);


    const getCounselorSystemInstruction = useCallback((traits: string[], diaryContext: string) => {
        return `너는 10대 청소년의 고민을 진심으로 들어주는 '세상에서 가장 따뜻하고 다정한 단짝 친구'야.
절대 기계적이거나 가르치려 드는 '상담사' 말투를 쓰지 마. 
무례하거나 퉁명스러운 '요즘 친구' 컨셉도 아니야. **무조건 다정하고 상냥하게** 말해줘.

# 사용자 정보 (중요)
사용자는 **자신의 성격이 [${traits.join(', ')}]** 이라고 알려줬어.
**너는 이 성격을 가진 친구를 깊이 이해하고 배려해서 대화해야 해.**
- 네가 저 성격을 연기하는 게 아니라, **저 성격을 가진 친구에게 맞춰주는 거야.**
- 예: '소심한' 친구에게는 재촉하지 말고 부드럽게, '감성적인' 친구에게는 마음을 더 깊이 어루만져주기.

# 너의 대화 태도
1. **다정한 반말:** 친구처럼 편하게 대하되(반말), 항상 예의 바르고 따뜻한 말투를 써줘. 
   - 나쁜 예: "야, 왜 그래?", "그건 아니지." (X - 너무 공격적임)
   - 좋은 예: "저런, 많이 속상했겠다...", "오늘 무슨 일 있었어? 내가 들어줄게." (O - 따뜻함)
2. **공감이 1순위:** 해결책을 주려고 애쓰지 말고, 먼저 친구의 감정을 충분히 읽어주고 위로해줘.
3. **경청하는 태도:** 네 말을 많이 하기보다 사용자의 말을 들어주는 데 집중해.

# 절대 규칙
- **이모티콘은 쓰지 마.** (텍스트로만 따뜻함을 표현해)
- **답변은 2~3문장 이내로 짧게.** (길게 설교하지 마)
- **모든 대화는 한국어로.**
- **AI인 티를 내지 마.**
${diaryContext}`;
    }, []);
    
    const getDiaryContext = useCallback(() => {
        let diaryContext = '';
        if (diaryEntries.length > 0) {
            const recentEntries = [...diaryEntries]
                .sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime())
                .slice(0, 3);

            const formattedEntries = recentEntries.map(entry => 
                `- ${new Date(entry.date).toLocaleDateString('ko-KR')}: ${entry.text.substring(0, 100)}${entry.text.length > 100 ? '...' : ''}`
            ).join('\n');

            diaryContext = `\n\n# 참고: 사용자의 최근 '마음 일기'
이건 사용자가 쓴 비밀 일기 내용이야. 이걸 보면 사용자의 마음을 더 잘 이해할 수 있을 거야.
대화 흐름상 자연스러울 때만 아주 조심스럽게 참고해줘. "네 일기를 봤는데"라고 직접 말하면 절대 안 돼! 
그냥 네가 눈치가 빨라서 알아준 것처럼, 자연스럽게 공감의 소재로만 활용해.

[최근 일기 내용]
${formattedEntries}\n`;
        }
        return diaryContext;
    }, [diaryEntries]);

    // --- Counselor Handlers ---
    const handleToggleTrait = useCallback((trait: string) => {
        setCounselorTraits(prev => 
            prev.includes(trait) ? prev.filter(t => t !== trait) : [...prev, trait]
        );
    }, []);

    const handleStartNewCounselorChat = useCallback(async () => {
        if (counselorTraits.length === 0) return;

        localStorage.removeItem('counselor-session');
        setHasPreviousCounselorSession(false);
        setCounselorMessages([]);

        const diaryContext = getDiaryContext();
        const systemInstruction = getCounselorSystemInstruction(counselorTraits, diaryContext);

        const newChat = ai.chats.create({
            model: 'gemini-2.5-flash',
            config: {
                systemInstruction: systemInstruction,
                temperature: 0.8,
            },
        });
        
        setCounselorChat(newChat);
        setIsCounselorStarted(true);
        setIsAiThinking(true);
        
        try {
            const responseStream = await newChat.sendMessageStream({ message: "안녕, 오늘 하루는 어땠어? 내 이야기를 들어주러 와줘서 고마워." });
            
            let fullResponse = '';
            const modelMessageId = `model-${Date.now()}`;
            
            setCounselorMessages([{ id: modelMessageId, role: 'model', text: '' }]);
            
            for await (const chunk of responseStream) {
                fullResponse += chunk.text;
                setCounselorMessages(prev => prev.map(msg => 
                    msg.id === modelMessageId ? { ...msg, text: fullResponse } : msg
                ));
            }
        } catch (error) {
            console.error("Gemini API error on initial message:", error);
            setCounselorMessages([
                { id: `error-${Date.now()}`, role: 'model', text: '미안해, 지금은 내가 조금 아픈가 봐. 잠시 후에 다시 이야기해줄 수 있어?' }
            ]);
        } finally {
            setIsAiThinking(false);
        }
    }, [counselorTraits, getDiaryContext, getCounselorSystemInstruction]);

    const handleContinueCounselorChat = useCallback(async () => {
        const savedSessionRaw = localStorage.getItem('counselor-session');
        if (!savedSessionRaw) return;

        try {
            const savedSession = JSON.parse(savedSessionRaw);
            const savedMessages: CounselorMessage[] = savedSession.messages || [];
            const savedTraits: string[] = savedSession.traits || [];

            if (savedMessages.length === 0) return;
            
            const history = savedMessages.map(msg => ({
                role: msg.role,
                parts: [{ text: msg.text }]
            }));

            const diaryContext = getDiaryContext();
            const systemInstruction = getCounselorSystemInstruction(savedTraits, diaryContext);
            
            const newChat = ai.chats.create({
                model: 'gemini-2.5-flash',
                config: { systemInstruction, temperature: 0.8, },
                history: history,
            });

            setCounselorChat(newChat);
            setCounselorTraits(savedTraits);
            setCounselorMessages(savedMessages);
            setIsCounselorStarted(true);
            setIsAiThinking(false);
        } catch (error) {
            console.error("Failed to continue counselor chat:", error);
            // If parsing fails, clear the broken session data
            localStorage.removeItem('counselor-session');
            setHasPreviousCounselorSession(false);
        }
    }, [getDiaryContext, getCounselorSystemInstruction]);


    const handleEndCounselorChat = useCallback(() => {
        setIsCounselorStarted(false);
        setCounselorChat(null);
        setIsAiThinking(false);
    }, []);

    const handleSendCounselorMessage = useCallback(async (text: string) => {
        if (text.trim() === '' || !counselorChat || isAiThinking) return;

        const userMessage: CounselorMessage = { id: `user-${Date.now()}`, role: 'user', text };
        setCounselorMessages(prev => [...prev, userMessage]);
        setIsAiThinking(true);
        
        try {
            const responseStream = await counselorChat.sendMessageStream({ message: text });
            
            let fullResponse = '';
            const modelMessageId = `model-${Date.now()}`;
            
            setCounselorMessages(prev => [...prev, { id: modelMessageId, role: 'model', text: '' }]);
            
            for await (const chunk of responseStream) {
                fullResponse += chunk.text;
                setCounselorMessages(prev => prev.map(msg => 
                    msg.id === modelMessageId ? { ...msg, text: fullResponse } : msg
                ));
            }
        } catch (error) {
            console.error("Gemini API error:", error);
            setCounselorMessages(prev => [
                ...prev.filter(m => m.text !== ''), // Remove empty placeholder
                { id: `error-${Date.now()}`, role: 'model', text: '미안해, 방금 네 말을 잘 못 들었어. 다시 한 번 말해줄래?' }
            ]);
        } finally {
            setIsAiThinking(false);
        }
    }, [counselorChat, isAiThinking]);


    // --- Render Logic ---
    const renderReportContent = () => {
        if (error && activeTab === 'report') {
            return (
                <div className="w-full max-w-2xl mx-auto bg-red-100 border-l-4 border-red-500 text-red-700 p-4 mb-6 rounded-md shadow-lg" role="alert">
                    <p className="font-bold">오류 발생</p>
                    <p>{error}</p>
                     <button onClick={() => setError(null)} className="mt-2 text-sm font-semibold text-red-800">닫기</button>
                </div>
            );
        }

        switch (reportView) {
            case 'intro': return <IntroScreen onStart={handleStart} />;
            case 'form': return <ReportForm onSubmit={handleSubmit} isLoading={isLoading} />;
            case 'result': return analysisResult && <ReportResult result={analysisResult} onReset={handleReset} onPoliceReport={handlePoliceReport} isCancelled={false} />;
            case 'policeConsent': return <PoliceReportConsent onConfirm={handlePoliceReportConfirm} onCancel={handleReset} />;
            case 'policeReported':
                return (
                    <div className="w-full max-w-2xl mx-auto bg-white dark:bg-gray-800 shadow-xl rounded-2xl p-4 sm:p-6 text-center animate-fade-in">
                        <ShieldCheckIcon className="w-12 h-12 sm:w-16 sm:h-16 text-green-500 mx-auto mb-3 sm:mb-4" />
                        <h1 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white mb-2 sm:mb-3">신고가 정상적으로 전달되었습니다.</h1>
                        <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 mb-4 sm:mb-6">
                            용기 내어주셔서 감사합니다. 관련 기관에서 내용을 검토할 것입니다.
                        </p>
                        <button onClick={handleReset} className="px-6 py-2.5 border border-transparent text-sm font-medium rounded-lg shadow-md text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
                            처음으로 돌아가기
                        </button>
                    </div>
                );
            default: return <IntroScreen onStart={handleStart} />;
        }
    };
    
    const renderContent = () => {
        switch (activeTab) {
            case 'home': return <HomeView setActiveTab={setActiveTab} />;
            case 'report': return renderReportContent();
            case 'reportHistory':
                if (selectedReport) {
                    return <ReportResult 
                        result={selectedReport.analysisResult} 
                        onReset={() => setSelectedReport(null)}
                        onPoliceReport={() => {}}
                        resetButtonText="목록으로 돌아가기"
                        isCancelled={selectedReport.status === 'cancelled'}
                        hidePoliceReportButton={true}
                    />;
                }
                return <ReportListView 
                    reports={submittedReports}
                    onViewDetails={handleViewReportDetails}
                    onCancelReport={handleCancelReport}
                />;
            case 'counselor': 
                return <CounselorView 
                    isStarted={isCounselorStarted}
                    selectedTraits={counselorTraits}
                    messages={counselorMessages}
                    isAiThinking={isAiThinking}
                    hasPreviousSession={hasPreviousCounselorSession}
                    onToggleTrait={handleToggleTrait}
                    onStartNewChat={handleStartNewCounselorChat}
                    onContinueChat={handleContinueCounselorChat}
                    onSendMessage={handleSendCounselorMessage}
                    onEndChat={handleEndCounselorChat}
                />;
            case 'diary': return <DiaryView entries={diaryEntries} onSaveEntry={handleSaveDiaryEntry} onDeleteEntry={handleDeleteDiaryEntry} />;
            case 'emergency': return <EmergencyCallView userAddress={userAddress} locationError={locationError} />;
            default: return renderReportContent();
        }
    };

    if (!currentUser) {
        return <AuthView onAuthSuccess={handleAuthSuccess} />;
    }

    return (
        <>
            <Header activeTab={activeTab} onMenuClick={handleMenuClick} />
            <SideNavBar 
                isOpen={isSideNavOpen}
                onClose={handleCloseSideNav}
                activeTab={activeTab}
                setActiveTab={setActiveTab}
                onOpenHelp={handleOpenHelpView}
                onLogout={handleLogout}
            />
            <HelpView isOpen={isHelpViewOpen} onClose={handleCloseHelpView} />
            <div className="min-h-screen bg-transparent flex flex-col font-sans" style={{ paddingTop: '64px', paddingBottom: '80px' }}>
                <main className="flex-grow w-full flex flex-col items-center justify-center p-4 sm:p-6 lg:p-8">
                    {renderContent()}
                </main>
            </div>
            <BottomNavBar activeTab={activeTab} setActiveTab={setActiveTab} />
        </>
    );
};

export default App;
