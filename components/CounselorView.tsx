
import React, { useState, useEffect, useRef } from 'react';
import type { CounselorMessage } from '../App';
import SendIcon from './icons/SendIcon';
import SparklesIcon from './icons/SparklesIcon';
import ArrowRightOnRectangleIcon from './icons/ArrowRightOnRectangleIcon';

interface CounselorViewProps {
    isStarted: boolean;
    selectedTraits: string[];
    messages: CounselorMessage[];
    isAiThinking: boolean;
    hasPreviousSession: boolean;
    onToggleTrait: (trait: string) => void;
    onStartNewChat: () => Promise<void>;
    onContinueChat: () => Promise<void>;
    onSendMessage: (text: string) => Promise<void>;
    onEndChat: () => void;
}

const traitSections = [
    {
        title: "나의 성격은 주로...",
        traits: ['내향적인', '외향적인', '신중한', '즉흥적인', '이성적인', '감성적인', '현실적인', '이상적인']
    },
    {
        title: "지금 내 기분은...",
        traits: ['우울함', '불안함', '화남', '무기력함', '평온함', '기쁨', '설렘', '복잡함']
    },
    {
        title: "대화에서 바라는 점은...",
        traits: ['가벼운 수다', '진지한 고민 상담', '객관적인 조언', '따뜻한 위로', '그냥 들어주기', '문제 해결']
    }
];


const CounselorView: React.FC<CounselorViewProps> = ({
    isStarted,
    selectedTraits,
    messages,
    isAiThinking,
    hasPreviousSession,
    onToggleTrait,
    onStartNewChat,
    onContinueChat,
    onSendMessage,
    onEndChat
}) => {
    const [inputValue, setInputValue] = useState<string>('');
    const [showNewChatConfirm, setShowNewChatConfirm] = useState<boolean>(false);
    const chatEndRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }, [messages, isAiThinking]);

    const handleSendMessage = async (e: React.FormEvent) => {
        e.preventDefault();
        if (inputValue.trim() === '' || isAiThinking) return;
        const text = inputValue;
        setInputValue('');
        await onSendMessage(text);
    };

    const handleNewChatClick = () => {
        if (selectedTraits.length === 0) return;
        if (hasPreviousSession) {
            setShowNewChatConfirm(true);
        } else {
            onStartNewChat();
        }
    };
    
    const handleConfirmNewChat = () => {
        onStartNewChat();
        setShowNewChatConfirm(false);
    };


    if (!isStarted) {
        return (
            <>
                <div className="w-full max-w-2xl mx-auto bg-white dark:bg-gray-800 shadow-xl rounded-2xl p-4 sm:p-6 animate-fade-in">
                    <div className="text-center mb-4 sm:mb-6">
                        <SparklesIcon className="w-10 h-10 sm:w-12 sm:h-12 text-amber-800 mx-auto mb-2 sm:mb-3" />
                        <h1 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white">저에 대해 알려주세요</h1>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            당신의 성격과 기분을 알려주시면, <br className="sm:hidden" />
                            AI가 당신에게 꼭 맞는 다정한 친구가 되어줄 거예요.
                        </p>
                    </div>
                    <div className="space-y-3 mb-6">
                        {traitSections.map((section, index) => (
                            <div key={index}>
                                <h3 className="text-base font-semibold text-gray-700 dark:text-gray-300 mb-2">{section.title}</h3>
                                <div className="flex flex-wrap gap-3">
                                    {section.traits.map(trait => (
                                        <button
                                            key={trait}
                                            onClick={() => onToggleTrait(trait)}
                                            className={`px-3 py-1.5 rounded-full text-sm font-medium border-2 transition-all duration-200 ${
                                                selectedTraits.includes(trait)
                                                    ? 'bg-amber-800 text-white border-amber-800'
                                                    : 'bg-transparent text-gray-600 dark:text-gray-300 border-gray-300 dark:border-gray-600 hover:bg-amber-100 dark:hover:bg-amber-800/50 hover:border-amber-300 dark:hover:border-amber-600'
                                            }`}
                                        >
                                            {trait}
                                        </button>
                                    ))}
                                </div>
                            </div>
                        ))}
                    </div>
                    <div className="flex gap-4">
                        <button 
                            onClick={handleNewChatClick}
                            disabled={selectedTraits.length === 0}
                            className="w-1/2 flex items-center justify-center gap-2 px-4 py-2.5 border border-transparent text-sm font-medium rounded-lg shadow-lg text-white bg-amber-800 hover:bg-amber-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all duration-300"
                        >
                            상담 시작하기
                        </button>
                        <button 
                            onClick={onContinueChat}
                            disabled={!hasPreviousSession}
                            className="w-1/2 flex items-center justify-center gap-2 px-4 py-2.5 border border-gray-400 dark:border-gray-500 text-sm font-medium rounded-lg shadow-lg text-gray-800 dark:text-white bg-white dark:bg-gray-600 hover:bg-gray-100 dark:hover:bg-gray-500 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gray-400 disabled:bg-gray-200 dark:disabled:bg-gray-700 disabled:text-gray-500 dark:disabled:text-gray-400 disabled:cursor-not-allowed transition-all duration-300"
                        >
                            이어서 대화하기
                        </button>
                    </div>
                </div>

                {showNewChatConfirm && (
                    <div 
                        className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 animate-fade-in"
                        aria-modal="true"
                        role="dialog"
                        onClick={() => setShowNewChatConfirm(false)}
                    >
                        <div 
                            className="bg-white dark:bg-gray-800 rounded-xl p-6 max-w-sm w-full mx-4 shadow-2xl"
                            onClick={(e) => e.stopPropagation()}
                        >
                            <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-2">새 상담을 시작하시겠습니까?</h2>
                            <p className="text-sm text-gray-600 dark:text-gray-300 mb-6">
                                이전 상담 내용은 사라지고, 선택한 키워드로 새로운 상담이 시작됩니다.
                            </p>
                             <div className="flex justify-end gap-4">
                                <button 
                                    onClick={() => setShowNewChatConfirm(false)}
                                    className="px-5 py-2 border border-gray-300 text-sm font-medium rounded-lg shadow-sm text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-600 transition-all duration-200"
                                >
                                    취소
                                </button>
                                <button 
                                    onClick={handleConfirmNewChat}
                                    className="px-5 py-2 border border-transparent text-sm font-medium rounded-lg shadow-lg text-white bg-amber-800 hover:bg-amber-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-600 transition-all duration-200"
                                >
                                    시작하기
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </>
        );
    }

    return (
        <div className="w-full max-w-2xl mx-auto bg-white dark:bg-gray-800 shadow-xl rounded-2xl flex flex-col h-[calc(100vh-120px)] sm:h-[80vh] animate-fade-in">
            <header className="p-4 border-b border-gray-200 dark:border-gray-700 flex items-center justify-between">
                <div className="w-8"></div>
                <h1 className="text-base sm:text-lg font-semibold text-gray-800 dark:text-white text-center">나만의 AI 상담사</h1>
                <button onClick={onEndChat} className="text-gray-500 hover:text-red-500 dark:text-gray-400 dark:hover:text-red-400 transition-colors" aria-label="상담 종료">
                    <ArrowRightOnRectangleIcon className="w-6 h-6" />
                </button>
            </header>
            <main className="flex-1 p-4 overflow-y-auto custom-scrollbar space-y-4">
                 {messages.length === 0 && isAiThinking && (
                     <div className="flex items-end gap-2.5 justify-start">
                         <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-900 flex items-center justify-center flex-shrink-0" title="AI 상담사">
                             <SparklesIcon className="w-5 h-5 text-amber-700 dark:text-amber-500" />
                         </div>
                        <div className="max-w-xs md:max-w-md p-3 rounded-2xl bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-bl-none">
                            <div className="flex items-center space-x-1.5">
                                <span className="h-1.5 w-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                <span className="h-1.5 w-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                <span className="h-1.5 w-1.5 bg-gray-400 rounded-full animate-bounce"></span>
                            </div>
                        </div>
                    </div>
                 )}
                 {messages.map((msg) => (
                    <div key={msg.id} className={`flex items-end gap-2.5 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                       {msg.role === 'model' && (
                           <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-900 flex items-center justify-center flex-shrink-0" title="AI 상담사">
                               <SparklesIcon className="w-5 h-5 text-amber-700 dark:text-amber-500" />
                           </div>
                       )}
                        <div className={`max-w-xs md:max-w-md p-3 rounded-2xl shadow-sm ${msg.role === 'user' ? 'bg-amber-700 text-white rounded-br-none' : 'bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-bl-none'}`}>
                            <p className="text-sm break-words whitespace-pre-wrap">{msg.text || '...'}</p>
                        </div>
                    </div>
                ))}
                 {isAiThinking && messages.length > 0 && messages[messages.length - 1]?.role !== 'model' && (
                    <div className="flex items-end gap-2.5 justify-start">
                         <div className="w-8 h-8 rounded-full bg-amber-100 dark:bg-amber-900 flex items-center justify-center flex-shrink-0" title="AI 상담사">
                             <SparklesIcon className="w-5 h-5 text-amber-700 dark:text-amber-500" />
                         </div>
                        <div className="max-w-xs md:max-w-md p-3 rounded-2xl bg-gray-200 dark:bg-gray-700 text-gray-800 dark:text-gray-200 rounded-bl-none">
                            <div className="flex items-center space-x-1.5">
                                <span className="h-1.5 w-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.3s]"></span>
                                <span className="h-1.5 w-1.5 bg-gray-400 rounded-full animate-bounce [animation-delay:-0.15s]"></span>
                                <span className="h-1.5 w-1.5 bg-gray-400 rounded-full animate-bounce"></span>
                            </div>
                        </div>
                    </div>
                 )}
                <div ref={chatEndRef} />
            </main>
            <footer className="p-4 border-t border-gray-200 dark:border-gray-700">
                 <form onSubmit={handleSendMessage} className="flex gap-2">
                    <input
                        type="text"
                        value={inputValue}
                        onChange={(e) => setInputValue(e.target.value)}
                        disabled={isAiThinking}
                        className="flex-1 px-4 py-2 border border-gray-300 rounded-full focus:ring-amber-600 focus:border-amber-600 dark:bg-gray-700 dark:border-gray-600 dark:text-white disabled:bg-gray-200 dark:disabled:bg-gray-600"
                        placeholder={isAiThinking ? "답변을 생성하고 있어요..." : "메시지를 입력하세요..."}
                        aria-label="채팅 메시지 입력"
                        onKeyPress={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                                handleSendMessage(e);
                            }
                        }}
                    />
                    <button
                        type="submit"
                        disabled={isAiThinking || inputValue.trim() === ''}
                        className="w-10 h-10 flex-shrink-0 flex items-center justify-center bg-amber-800 text-white rounded-full hover:bg-amber-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-600 disabled:bg-gray-400 disabled:cursor-not-allowed"
                        aria-label="메시지 전송"
                    >
                        <SendIcon className="w-5 h-5" />
                    </button>
                </form>
            </footer>
        </div>
    );
};

export default CounselorView;
