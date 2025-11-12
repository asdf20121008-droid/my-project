import React, { useState } from 'react';
import XIcon from './icons/XIcon';
import HomeIcon from './icons/HomeIcon';
import DocumentTextIcon from './icons/DocumentTextIcon';
import SparklesIcon from './icons/SparklesIcon';
import BookOpenIcon from './icons/BookOpenIcon';
import PhoneIcon from './icons/PhoneIcon';

interface HelpViewProps {
    isOpen: boolean;
    onClose: () => void;
}

const helpTopics = [
    { id: 'home', title: '홈', description: '서비스의 첫 화면으로, 주요 기능 안내와 제보 시작 버튼을 제공합니다.', icon: <HomeIcon className="w-5 h-5" /> },
    { id: 'report', title: '제보하기', description: '학교 폭력 사례를 익명으로 제보하고 AI를 통해 심각도, 신뢰도 등을 분석받을 수 있습니다.', icon: <DocumentTextIcon className="w-5 h-5" /> },
    { id: 'counselor', title: 'AI 상담', description: '당신의 성향과 기분에 맞춘 AI 상담사와 일대일로 대화하며 마음의 짐을 털어놓을 수 있습니다.', icon: <SparklesIcon className="w-5 h-5" /> },
    { id: 'diary', title: '마음 일기', description: '다른 사람에게는 보이지 않는, 당신의 기기에만 저장되는 비밀 일기장입니다. 감정을 기록하고 관리해보세요.', icon: <BookOpenIcon className="w-5 h-5" /> },
    { id: 'emergency', title: '긴급 전화', description: '위급한 상황일 때 경찰청, 학교폭력 신고센터 등 도움을 받을 수 있는 기관으로 바로 전화할 수 있습니다.', icon: <PhoneIcon className="w-5 h-5" /> },
];

const HelpView: React.FC<HelpViewProps> = ({ isOpen, onClose }) => {
    const [selectedTopic, setSelectedTopic] = useState('home');

    if (!isOpen) {
        return null;
    }

    const currentTopic = helpTopics.find(topic => topic.id === selectedTopic);

    return (
        <div 
            className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 animate-fade-in"
            aria-modal="true"
            role="dialog"
            onClick={onClose}
        >
            <div 
                className="bg-white dark:bg-gray-800 rounded-2xl p-6 md:p-8 max-w-4xl w-full mx-4 shadow-2xl flex flex-col h-[80vh] md:h-auto md:max-h-[80vh]"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between mb-6 flex-shrink-0">
                    <h2 className="text-2xl font-bold text-gray-900 dark:text-white">도움말</h2>
                    <button onClick={onClose} className="p-2 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full" aria-label="닫기">
                        <XIcon className="w-6 h-6" />
                    </button>
                </div>

                <div className="flex flex-col md:flex-row flex-grow min-h-0">
                    {/* Topic List */}
                    <div className="w-full md:w-1/3 pr-0 md:pr-6 border-b md:border-b-0 md:border-r border-gray-200 dark:border-gray-700 pb-4 md:pb-0 mb-4 md:mb-0 overflow-y-auto custom-scrollbar">
                        <nav className="space-y-2">
                            {helpTopics.map(topic => (
                                <button
                                    key={topic.id}
                                    onClick={() => setSelectedTopic(topic.id)}
                                    className={`w-full flex items-center p-3 text-left rounded-lg transition-colors duration-200 ${
                                        selectedTopic === topic.id
                                            ? 'bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300 font-semibold'
                                            : 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                                    }`}
                                >
                                    {topic.icon}
                                    <span className="ml-3">{topic.title}</span>
                                </button>
                            ))}
                        </nav>
                    </div>

                    {/* Topic Content */}
                    <div className="w-full md:w-2/3 pl-0 md:pl-6 flex-grow overflow-y-auto custom-scrollbar">
                        {currentTopic && (
                            <div className="animate-fade-in">
                                <div className="flex items-center mb-4">
                                    <div className="text-amber-700 dark:text-amber-500">{React.cloneElement(currentTopic.icon, { className: 'w-8 h-8' })}</div>
                                    <h3 className="text-xl font-bold text-gray-800 dark:text-white ml-4">{currentTopic.title}</h3>
                                </div>
                                <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
                                    {currentTopic.description}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default HelpView;