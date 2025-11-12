
import React from 'react';
import type { SubmittedReport } from '../types';
import ListBulletIcon from './icons/ListBulletIcon';

interface ReportListViewProps {
    reports: SubmittedReport[];
    onViewDetails: (report: SubmittedReport) => void;
    onCancelReport: (id: string) => void;
}

const StatusBadge: React.FC<{ status: SubmittedReport['status'] }> = ({ status }) => {
    const styles = {
        'submitted': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
        'cancelled': 'bg-gray-200 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
    };
    const text = {
        'submitted': '접수 완료',
        'cancelled': '취소됨',
    };
    return (
        <span className={`px-2.5 py-0.5 text-xs font-medium rounded-full ${styles[status]}`}>
            {text[status]}
        </span>
    );
};

const ActionLevelBadge: React.FC<{ level: string }> = ({ level }) => {
    const styles: {[key: string]: string} = {
        '1단계(상담)': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
        '2단계(학교 연계)': 'bg-orange-100 text-orange-800 dark:bg-orange-900 dark:text-orange-300',
        '3단계(경찰 즉시 연계)': 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-300',
    };
    // Fallback for old data or unknown levels
    const style = styles[level] || 'bg-gray-100 text-gray-800';
    
    return (
        <span className={`px-2.5 py-0.5 text-xs font-medium rounded-full ${style}`}>
            {level}
        </span>
    );
};


const ReportListView: React.FC<ReportListViewProps> = ({ reports, onViewDetails, onCancelReport }) => {
    return (
        <div className="w-full max-w-2xl mx-auto bg-white dark:bg-gray-800 shadow-xl rounded-2xl p-4 sm:p-6 animate-fade-in">
            <div className="text-center mb-4 sm:mb-6">
                <ListBulletIcon className="w-10 h-10 sm:w-12 sm:h-12 text-amber-800 mx-auto mb-2 sm:mb-3" />
                <h1 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white">나의 제보 내역</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">내가 제출한 제보 목록입니다. 제보를 취소할 수 있습니다.</p>
            </div>
            
            <div className="space-y-4 max-h-[60vh] overflow-y-auto custom-scrollbar pr-2">
                {reports.length === 0 ? (
                    <p className="text-center text-gray-500 dark:text-gray-400 py-10">아직 제보한 내역이 없습니다.</p>
                ) : (
                    reports.map(report => (
                        <div
                            key={report.id}
                            className={`p-3 rounded-lg flex flex-col sm:flex-row items-start sm:items-center justify-between gap-2 transition-colors duration-200 ${
                                report.status === 'cancelled' 
                                ? 'bg-gray-100 dark:bg-gray-900/50 opacity-70' 
                                : 'bg-gray-50 dark:bg-gray-900/50 shadow-sm'
                            }`}
                        >
                            <div className="flex-1 min-w-0">
                                <p className="text-xs text-gray-500 dark:text-gray-400">
                                    {new Date(report.submittedAt).toLocaleString('ko-KR')}
                                </p>
                                <p className="font-semibold text-sm text-gray-800 dark:text-gray-200 truncate" title={report.reportData.school}>
                                    {report.reportData.school}
                                </p>
                                <div className="flex items-center gap-2 mt-1.5 flex-wrap">
                                    <StatusBadge status={report.status} />
                                    <ActionLevelBadge level={report.analysisResult.actionLevel} />
                                </div>
                            </div>
                            <div className="flex-shrink-0 flex items-center gap-2 w-full sm:w-auto">
                                <button 
                                    onClick={() => onViewDetails(report)}
                                    className="w-1/2 sm:w-auto px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md shadow-sm text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-100 dark:hover:bg-gray-600 border border-gray-300 dark:border-gray-600 transition-colors"
                                >
                                    상세보기
                                </button>
                                <button
                                    onClick={() => onCancelReport(report.id)}
                                    disabled={report.status === 'cancelled'}
                                    className="w-1/2 sm:w-auto px-3 py-1.5 text-xs sm:text-sm font-medium rounded-md shadow-sm text-white bg-red-600 hover:bg-red-700 disabled:bg-gray-400 disabled:cursor-not-allowed transition-colors"
                                >
                                    제보 취소
                                </button>
                            </div>
                        </div>
                    ))
                )}
            </div>
        </div>
    );
};

export default ReportListView;
