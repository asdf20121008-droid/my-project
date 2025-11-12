import React from 'react';
import type { ActiveTab } from '../App';
import ShieldCheckIcon from './icons/ShieldCheckIcon';

interface HomeViewProps {
    setActiveTab: (tab: ActiveTab) => void;
}

const HomeView: React.FC<HomeViewProps> = ({ setActiveTab }) => {
    return (
        <div className="w-full max-w-2xl mx-auto flex flex-col items-center justify-center text-center p-4 animate-fade-in">
            
            <div className="relative mb-4 sm:mb-6">
                <div className="absolute -inset-2 bg-amber-200 dark:bg-amber-800 rounded-full blur-3xl opacity-30 dark:opacity-40"></div>
                <ShieldCheckIcon className="relative w-16 h-16 sm:w-20 sm:h-20 text-amber-800 dark:text-amber-400" />
            </div>

            <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 dark:text-white mb-2 sm:mb-3 leading-tight">
                혼자가 아니야,<br />우리가 곁에 있을게.
            </h1>

            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 mb-4 sm:mb-8 max-w-xl">
                이곳은 학교 폭력으로 힘들어하는 당신을 위한 안전한 공간입니다.
                당신의 이야기에 귀 기울이고, 실질적인 도움을 드리기 위해 AI 기술과 함께합니다.
            </p>
            
            <div className="space-y-3 mb-6 sm:mb-10 text-left bg-white/50 dark:bg-gray-800/50 p-4 rounded-2xl border border-gray-200 dark:border-gray-700 w-full max-w-md">
               <h2 className="text-lg font-semibold text-center text-gray-800 dark:text-white mb-3">주요 기능 소개</h2>
                <ul className="space-y-3">
                    <li className="flex items-start">
                        <span className="text-amber-700 dark:text-amber-500 font-bold mr-3 mt-1">✓</span>
                        <span className="text-sm text-gray-700 dark:text-gray-300"><b>익명 제보:</b> 겪고 있거나 목격한 일을 안전하게 제보하고 AI의 심층 분석을 받아보세요.</span>
                    </li>
                     <li className="flex items-start">
                        <span className="text-amber-700 dark:text-amber-500 font-bold mr-3 mt-1">✓</span>
                        <span className="text-sm text-gray-700 dark:text-gray-300"><b>AI 마음 상담:</b> 나만의 AI 상담사를 만들어 마음속 깊은 이야기를 편안하게 나눠보세요.</span>
                    </li>
                     <li className="flex items-start">
                        <span className="text-amber-700 dark:text-amber-500 font-bold mr-3 mt-1">✓</span>
                        <span className="text-sm text-gray-700 dark:text-gray-300"><b>마음 일기:</b> 당신의 기기에만 저장되는 비밀 일기장으로 감정을 안전하게 기록하고 관리하세요.</span>
                    </li>
                </ul>
            </div>

            <button
                onClick={() => setActiveTab('report')}
                className="w-full max-w-sm px-8 py-3 border border-transparent text-base font-medium rounded-full shadow-lg text-white bg-amber-800 hover:bg-amber-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-600 transition-transform transform hover:scale-105 duration-300"
            >
                도움이 필요해요 (익명 제보 시작)
            </button>
        </div>
    );
};

export default HomeView;