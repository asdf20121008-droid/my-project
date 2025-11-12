import React from 'react';
import type { ActiveTab } from '../App';
import DocumentTextIcon from './icons/DocumentTextIcon';
import PhoneIcon from './icons/PhoneIcon';
import SparklesIcon from './icons/SparklesIcon';
import BookOpenIcon from './icons/BookOpenIcon';
import HomeIcon from './icons/HomeIcon';

interface BottomNavBarProps {
    activeTab: ActiveTab;
    setActiveTab: (tab: ActiveTab) => void;
}

const NavItem: React.FC<{
    label: string;
    icon: React.ReactNode;
    isActive: boolean;
    onClick: () => void;
}> = ({ label, icon, isActive, onClick }) => {
    const activeClasses = 'text-amber-800 dark:text-amber-500';
    const inactiveClasses = 'text-stone-500 dark:text-stone-400 hover:text-amber-700 dark:hover:text-amber-500';

    return (
        <button
            onClick={onClick}
            className={`flex flex-col items-center justify-center w-full pt-2 pb-1 transition-colors duration-200 ${isActive ? activeClasses : inactiveClasses}`}
            aria-label={label}
            aria-current={isActive ? 'page' : undefined}
        >
            {icon}
            <span className="text-xs font-medium mt-1">{label}</span>
        </button>
    );
};

const BottomNavBar: React.FC<BottomNavBarProps> = ({ activeTab, setActiveTab }) => {
    const navItems: { id: ActiveTab; label: string; icon: React.ReactNode }[] = [
        { id: 'home', label: '홈', icon: <HomeIcon className="w-6 h-6" /> },
        { id: 'report', label: '제보하기', icon: <DocumentTextIcon className="w-6 h-6" /> },
        { id: 'counselor', label: 'AI 상담', icon: <SparklesIcon className="w-6 h-6" /> },
        { id: 'diary', label: '마음 일기', icon: <BookOpenIcon className="w-6 h-6" /> },
        { id: 'emergency', label: '긴급 전화', icon: <PhoneIcon className="w-6 h-6" /> },
    ];

    // The home button is special, it should take up more space
    const homeItem = navItems.find(item => item.id === 'home');
    const otherItems = navItems.filter(item => item.id !== 'home');


    return (
        <nav className="fixed bottom-0 left-0 right-0 h-16 bg-white/80 dark:bg-gray-900/80 backdrop-blur-md shadow-[0_-2px_10px_rgba(0,0,0,0.05)] dark:shadow-[0_-2px_10px_rgba(0,0,0,0.2)] flex justify-around items-center border-t border-gray-200 dark:border-gray-700">
             {otherItems.slice(0, 2).map(item => (
                 <NavItem
                    key={item.id}
                    label={item.label}
                    icon={item.icon}
                    isActive={activeTab === item.id}
                    onClick={() => setActiveTab(item.id)}
                />
             ))}
             {homeItem && (
                 <div className="relative -top-4">
                     <button 
                        onClick={() => setActiveTab('home')} 
                        className={`w-16 h-16 flex items-center justify-center rounded-full shadow-lg transition-all duration-300 transform hover:scale-110 ${activeTab === 'home' ? 'bg-amber-800 text-white' : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'}`}
                        aria-label="홈"
                     >
                         <HomeIcon className="w-8 h-8"/>
                     </button>
                 </div>
             )}
             {otherItems.slice(2).map(item => (
                 <NavItem
                    key={item.id}
                    label={item.label}
                    icon={item.icon}
                    isActive={activeTab === item.id}
                    onClick={() => setActiveTab(item.id)}
                />
             ))}
        </nav>
    );
};

export default BottomNavBar;