import React from 'react';
import ShieldCheckIcon from './icons/ShieldCheckIcon';

interface IntroScreenProps {
    onStart: () => void;
}

const IntroScreen: React.FC<IntroScreenProps> = ({ onStart }) => {
    return (
        <div className="w-full max-w-2xl mx-auto bg-white dark:bg-gray-800 shadow-xl rounded-2xl p-4 sm:p-6 text-center animate-fade-in">
            <ShieldCheckIcon className="w-12 h-12 sm:w-16 sm:h-16 text-amber-800 mx-auto mb-4" />
            <h1 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white mb-2 sm:mb-3">너를 위한 학폭 도우미</h1>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 mb-4">
                여러분의 용기가 안전한 학교를 만듭니다. <br /> 모든 제보는 AI를 통해 분석되며, 철저히 익명으로 처리됩니다.
            </p>
            <div className="bg-gray-100 dark:bg-gray-700/50 p-3 rounded-lg text-xs sm:text-sm text-gray-700 dark:text-gray-300 mb-4 sm:mb-6">
                <p>
                    AI는 제보의 심각성과 신뢰도를 분석합니다. 신뢰도가 높은 심각한 사안의 경우, 여러분의 동의 하에 경찰에 신고하는 절차를 안내해드릴 수 있습니다.
                </p>
            </div>
            <button
                onClick={onStart}
                className="w-full px-6 py-3 border border-transparent text-base font-medium rounded-lg shadow-lg text-white bg-amber-800 hover:bg-amber-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-600 transition-transform transform hover:scale-105 duration-300"
            >
                제보 시작하기
            </button>
        </div>
    );
};

export default IntroScreen;