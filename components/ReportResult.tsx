
import React from 'react';
import type { AnalysisResult } from '../types';
import ShieldCheckIcon from './icons/ShieldCheckIcon';
import InfoIcon from './icons/InfoIcon';
import WarningIcon from './icons/WarningIcon';

interface ReportResultProps {
    result: AnalysisResult;
    onReset: () => void;
    onPoliceReport: () => void;
    resetButtonText?: string;
    isCancelled?: boolean;
    hidePoliceReportButton?: boolean;
}

const ActionLevelBadge: React.FC<{ level: AnalysisResult['actionLevel'] }> = ({ level }) => {
    const styles = {
        '1단계(상담)': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300 border-green-200 dark:border-green-800',
        '2단계(학교 연계)': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300 border-orange-200 dark:border-orange-800',
        '3단계(경찰 즉시 연계)': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300 border-red-200 dark:border-red-800',
    };
    return (
        <span className={`px-3 py-1.5 text-sm font-bold rounded-lg border ${styles[level] || 'bg-gray-100'}`}>
            {level}
        </span>
    );
};

const CredibilityBadge: React.FC<{ credibility: AnalysisResult['credibility'] }> = ({ credibility }) => {
    const credibilityStyles = {
        '낮음': 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
        '중간': 'bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300',
        '높음': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
    };
    return (
        <span className={`px-3 py-1 text-sm font-medium rounded-full ${credibilityStyles[credibility]}`}>
            신뢰도 {credibility}
        </span>
    );
};


const ReportResult: React.FC<ReportResultProps> = ({ result, onReset, onPoliceReport, resetButtonText, isCancelled, hidePoliceReportButton }) => {
    // Only show police report button if Action Level is 3 and report is not cancelled/hidden
    const showPoliceReportButton = result.actionLevel === '3단계(경찰 즉시 연계)' && !isCancelled && !hidePoliceReportButton;

    return (
        <div className="w-full max-w-2xl mx-auto bg-white dark:bg-gray-800 shadow-xl rounded-2xl p-4 sm:p-6 animate-fade-in">
            <div className="text-center mb-4">
                <ShieldCheckIcon className="w-10 h-10 sm:w-12 sm:h-12 text-green-500 mx-auto mb-2 sm:mb-3" />
                <h1 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white">제보가 안전하게 접수되었습니다.</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">소중한 용기를 내주셔서 감사합니다. AI가 제보 내용을 분석한 결과입니다.</p>
            </div>
            
            <div className="space-y-3 bg-gray-50 dark:bg-gray-900/50 p-4 rounded-lg">
                {result.credibility === '낮음' && (
                    <div className="flex items-start p-4 rounded-lg bg-yellow-50 dark:bg-yellow-900/50 border border-yellow-300 dark:border-yellow-700">
                        <WarningIcon className="w-6 h-6 text-yellow-500 flex-shrink-0 mt-0.5 mr-3" />
                        <div>
                            <h4 className="font-semibold text-yellow-800 dark:text-yellow-200">정보 부족 또는 불일치 감지</h4>
                            <p className="text-sm text-yellow-700 dark:text-yellow-300 mt-1">
                                AI 분석 결과, 제보 내용의 시공간적 개연성이 부족하거나 첨부된 증거와 내용이 일치하지 않는 부분이 감지되었습니다. 더 정확한 도움을 위해 구체적인 정보를 보완해주시거나, 장난스런 내용은 삼가주세요.
                            </p>
                        </div>
                    </div>
                )}

                <div className="flex flex-col sm:flex-row gap-4">
                    <div className="flex-1">
                        <h3 className="font-semibold text-base sm:text-lg text-gray-800 dark:text-gray-200 mb-2">AI 판단 조치 단계</h3>
                        <div className="flex items-center">
                            <ActionLevelBadge level={result.actionLevel} />
                        </div>
                    </div>
                     <div className="flex-1">
                        <h3 className="font-semibold text-base sm:text-lg text-gray-800 dark:text-gray-200 mb-2">신뢰도 분석</h3>
                        <div className="flex items-center space-x-2">
                            <CredibilityBadge credibility={result.credibility} />
                        </div>
                    </div>
                </div>
                 <div>
                     <div className="flex items-start p-3 rounded-lg bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700">
                        <InfoIcon className="w-5 h-5 text-gray-500 flex-shrink-0 mt-0.5 mr-3" />
                        <p className="text-sm text-gray-700 dark:text-gray-300 leading-relaxed">
                            <span className="font-bold block mb-1">분석 근거:</span>
                            {result.credibilityReasoning}
                        </p>
                    </div>
                 </div>
                
                <div>
                    <h3 className="font-semibold text-base sm:text-lg text-gray-800 dark:text-gray-200 mb-2">주요 폭력 유형</h3>
                    <div className="flex flex-wrap gap-2">
                        {result.categories.map((category, index) => (
                            <span key={index} className="px-3 py-1 text-sm font-medium rounded-full bg-amber-100 text-amber-800 dark:bg-amber-900 dark:text-amber-300">
                                {category}
                            </span>
                        ))}
                    </div>
                </div>

                <div>
                    <h3 className="font-semibold text-base sm:text-lg text-gray-800 dark:text-gray-200 mb-2">AI 추천 행동 가이드</h3>
                    <ul className="space-y-2">
                        {result.recommendations.map((rec, index) => (
                            <li key={index} className="flex items-start p-3 rounded-lg bg-white dark:bg-gray-800 shadow-sm border border-gray-200 dark:border-gray-700">
                                <InfoIcon className="w-5 h-5 text-amber-600 flex-shrink-0 mt-1 mr-3" />
                                <p className="text-sm text-gray-700 dark:text-gray-300">{rec}</p>
                            </li>
                        ))}
                    </ul>
                </div>
            </div>

            <div className="mt-4 flex justify-center items-center gap-4 flex-wrap">
                <button
                    onClick={onReset}
                    className="px-6 py-2.5 border border-transparent text-sm font-medium rounded-lg shadow-md text-white bg-amber-800 hover:bg-amber-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-600 transition-all duration-300"
                >
                    {resetButtonText || '새로운 제보하기'}
                </button>
                {showPoliceReportButton && (
                    <button
                        onClick={onPoliceReport}
                        className="px-6 py-2.5 border border-transparent text-sm font-medium rounded-lg shadow-lg text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all duration-300 animate-pulse"
                    >
                        경찰 즉시 연계
                    </button>
                )}
            </div>
        </div>
    );
};

export default ReportResult;
