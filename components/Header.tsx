import React from 'react';
import type { ActiveTab } from '../App';
import MenuIcon from './icons/MenuIcon';

interface HeaderProps {
    onMenuClick: () => void;
    activeTab: ActiveTab;
}

const getTitle = (tab: ActiveTab): string => {
    switch (tab) {
        case 'home': return '너를 위한 학폭 도우미';
        case 'report': return '익명 제보';
        case 'reportHistory': return '나의 제보 내역';
        case 'counselor': return 'AI 상담';
        case 'diary': return '마음 일기';
        case 'emergency': return '긴급 전화';
        default: return '너를 위한 학폭 도우미';
    }
};

const Header: React.FC<HeaderProps> = ({ onMenuClick, activeTab }) => {
    return (
        <header className="fixed top-0 left-0 right-0 h-16 bg-white/80 dark:bg-gray-800/80 backdrop-blur-md shadow-md z-30 flex items-center justify-between px-4">
            <button
                onClick={onMenuClick}
                className="p-2 text-gray-700 dark:text-gray-200 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full transition-colors"
                aria-label="메뉴 열기"
            >
                <MenuIcon className="w-6 h-6" />
            </button>
            <h1 className="text-lg font-bold text-gray-800 dark:text-white">
                {getTitle(activeTab)}
            </h1>
            <div className="w-10"></div> {/* Spacer to balance the title */}
        </header>
    );
};

export default Header;