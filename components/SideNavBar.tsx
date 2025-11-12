import React from 'react';
import type { ActiveTab } from '../App';
import DocumentTextIcon from './icons/DocumentTextIcon';
import PhoneIcon from './icons/PhoneIcon';
import SparklesIcon from './icons/SparklesIcon';
import BookOpenIcon from './icons/BookOpenIcon';
import XIcon from './icons/XIcon';
import HomeIcon from './icons/HomeIcon';
import QuestionMarkCircleIcon from './icons/QuestionMarkCircleIcon';
import ListBulletIcon from './icons/ListBulletIcon';
import ArrowRightOnRectangleIcon from './icons/ArrowRightOnRectangleIcon';

interface SideNavBarProps {
    isOpen: boolean;
    onClose: () => void;
    activeTab: ActiveTab;
    setActiveTab: (tab: ActiveTab) => void;
    onOpenHelp: () => void;
    onLogout: () => void;
}

const NavItem: React.FC<{
    label: string;
    icon: React.ReactNode;
    isActive: boolean;
    onClick: () => void;
}> = ({ label, icon, isActive, onClick }) => {
    const activeClasses = 'bg-amber-100 dark:bg-amber-900/50 text-amber-800 dark:text-amber-300';
    const inactiveClasses = 'text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700';

    return (
        <li>
            <a
                href="#"
                onClick={(e) => {
                    e.preventDefault();
                    onClick();
                }}
                className={`flex items-center p-3 text-base font-medium rounded-lg transition-colors duration-200 ${isActive ? activeClasses : inactiveClasses}`}
                aria-current={isActive ? 'page' : undefined}
            >
                {icon}
                <span className="ml-4">{label}</span>
            </a>
        </li>
    );
};

const SideNavBar: React.FC<SideNavBarProps> = ({ isOpen, onClose, activeTab, setActiveTab, onOpenHelp, onLogout }) => {
    const navItems: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
        { id: 'home', label: '홈', icon: <HomeIcon className="w-6 h-6" /> },
        { id: 'report', label: '제보하기', icon: <DocumentTextIcon className="w-6 h-6" /> },
        { id: 'reportHistory', label: '제보 내역', icon: <ListBulletIcon className="w-6 h-6" /> },
        { id: 'counselor', label: 'AI 상담', icon: <SparklesIcon className="w-6 h-6" /> },
        { id: 'diary', label: '마음 일기', icon: <BookOpenIcon className="w-6 h-6" /> },
        { id: 'emergency', label: '긴급 전화', icon: <PhoneIcon className="w-6 h-6" /> },
    ];

    const handleNavItemClick = (tab: ActiveTab) => {
        setActiveTab(tab);
        onClose();
    };

    const handleHelpClick = () => {
        onOpenHelp();
        onClose();
    };


    return (
        <>
            {/* Overlay */}
            <div
                className={`fixed inset-0 bg-black/60 z-40 transition-opacity duration-300 ${isOpen ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}
                onClick={onClose}
                aria-hidden="true"
            ></div>

            {/* Sidebar */}
            <aside
                className={`fixed top-0 left-0 z-50 w-72 h-full bg-white dark:bg-gray-800 shadow-2xl transition-transform duration-300 ease-in-out ${isOpen ? 'translate-x-0' : '-translate-x-full'}`}
                aria-label="사이드 네비게이션"
            >
                <div className="h-full px-3 py-4 overflow-y-auto flex flex-col">
                    <div>
                        <div className="flex items-center justify-between mb-8 px-1">
                            <h2 className="text-xl font-bold text-gray-800 dark:text-white">메뉴</h2>
                            <button
                                onClick={onClose}
                                className="p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-full"
                                aria-label="메뉴 닫기"
                            >
                                <XIcon className="w-6 h-6" />
                            </button>
                        </div>
                        <ul className="space-y-2 font-medium">
                            {navItems.map(item => (
                                <NavItem
                                    key={item.id}
                                    label={item.label}
                                    icon={item.icon}
                                    isActive={activeTab === item.id}
                                    onClick={() => handleNavItemClick(item.id)}
                                />
                            ))}
                        </ul>
                    </div>

                    <div className="mt-auto pt-6 border-t border-gray-200 dark:border-gray-700">
                         <ul className="space-y-2 font-medium">
                            <NavItem
                                label="도움말"
                                icon={<QuestionMarkCircleIcon className="w-6 h-6" />}
                                isActive={false}
                                onClick={handleHelpClick}
                            />
                             <li>
                                <a
                                    href="#"
                                    onClick={(e) => {
                                        e.preventDefault();
                                        onLogout();
                                        onClose();
                                    }}
                                    className="flex items-center p-3 text-base font-medium rounded-lg text-red-600 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/50"
                                >
                                    <ArrowRightOnRectangleIcon className="w-6 h-6" />
                                    <span className="ml-4">로그아웃</span>
                                </a>
                            </li>
                        </ul>
                    </div>
                </div>
            </aside>
        </>
    );
};

export default SideNavBar;