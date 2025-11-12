import React from 'react';
import WarningIcon from './icons/WarningIcon';
import InfoIcon from './icons/InfoIcon';

interface PoliceReportConsentProps {
    onConfirm: () => void;
    onCancel: () => void;
}

const PoliceReportConsent: React.FC<PoliceReportConsentProps> = ({ onConfirm, onCancel }) => {
    return (
        <div className="w-full max-w-2xl mx-auto bg-white dark:bg-gray-800 shadow-xl rounded-2xl p-4 sm:p-6 text-center animate-fade-in">
            <WarningIcon className="w-12 h-12 sm:w-16 sm:h-16 text-red-500 mx-auto mb-4" />
            <h1 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white mb-2 sm:mb-3">경찰 신고 동의</h1>
            <p className="text-sm sm:text-base text-gray-600 dark:text-gray-300 mb-4">
                AI 분석 결과, 제보 내용의 심각도와 신뢰도가 매우 높아 공식적인 조치가 필요하다고 판단됩니다.
            </p>
            <div className="bg-yellow-50 dark:bg-yellow-900/50 p-4 rounded-lg text-sm text-left text-yellow-800 dark:text-yellow-200 mb-4 sm:mb-6 flex items-start gap-3">
                <InfoIcon className="w-6 h-6 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-1" />
                <p>
                    경찰에 이 내용을 익명으로 전달하시겠습니까? 여러분의 신원은 철저히 보호되며, 신고 절차는 안전하게 진행됩니다. 이 단계는 더 큰 피해를 막기 위한 중요한 조치일 수 있습니다.
                </p>
            </div>
            <div className="flex justify-center gap-4">
                <button
                    onClick={onCancel}
                    className="px-6 py-2.5 border border-gray-300 text-sm font-medium rounded-lg shadow-sm text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-indigo-500 transition-all duration-300"
                >
                    아니요, 진행하지 않음
                </button>
                 <button
                    onClick={onConfirm}
                    className="px-6 py-2.5 border border-transparent text-sm font-medium rounded-lg shadow-lg text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all duration-300"
                >
                    동의 및 신고 진행
                </button>
            </div>
        </div>
    );
};

export default PoliceReportConsent;