
import React, { useState } from 'react';
import type { ReportData } from '../types';
import { BullyingType } from '../types';
import SendIcon from './icons/SendIcon';
import ShieldCheckIcon from './icons/ShieldCheckIcon';
import UploadIcon from './icons/UploadIcon';
import MapPinIcon from './icons/MapPinIcon';

interface ReportFormProps {
    onSubmit: (data: ReportData) => void;
    isLoading: boolean;
}

const BullyingTypeCheckbox: React.FC<{
    type: BullyingType;
    checked: boolean;
    onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
}> = ({ type, checked, onChange }) => (
    <label className="flex items-center space-x-3 cursor-pointer">
        <input
            type="checkbox"
            name="bullyingTypes"
            value={type}
            checked={checked}
            onChange={onChange}
            className="form-checkbox h-5 w-5 text-amber-700 rounded border-gray-300 dark:border-gray-600 dark:bg-gray-700 focus:ring-amber-600"
        />
        <span className="text-gray-700 dark:text-gray-300">{type}</span>
    </label>
);

const ReportForm: React.FC<ReportFormProps> = ({ onSubmit, isLoading }) => {
    const [formData, setFormData] = useState<Omit<ReportData, 'evidence'>>({
        school: '',
        incidentDate: '',
        location: '',
        victimName: '',
        bullyingTypes: [],
        description: '',
        perpetrator: '',
        otherBullyingTypeDetail: '',
    });
    const [evidenceFiles, setEvidenceFiles] = useState<File[]>([]);
    const [isFetchingLocation, setIsFetchingLocation] = useState<boolean>(false);
    const [locationError, setLocationError] = useState<string | null>(null);

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleCheckboxChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const { value, checked } = e.target;
        setFormData(prev => {
            const newTypes = checked
                ? [...prev.bullyingTypes, value]
                : prev.bullyingTypes.filter(type => type !== value);

            const newOtherDetail = newTypes.includes(BullyingType.OTHER) ? prev.otherBullyingTypeDetail : '';

            return { ...prev, bullyingTypes: newTypes, otherBullyingTypeDetail: newOtherDetail };
        });
    };
    
    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files) {
            const files = Array.from(e.target.files);
            const newFiles = [...evidenceFiles, ...files].slice(0, 3);
            setEvidenceFiles(newFiles);
             e.target.value = ''; // Reset file input to allow re-selection of the same file
        }
    };

    const removeFile = (index: number) => {
        setEvidenceFiles(prev => prev.filter((_, i) => i !== index));
    };

    const fileToBase64 = (file: File): Promise<{ mimeType: string, data: string }> => {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => {
                const result = reader.result as string;
                const [header, data] = result.split(',');
                const mimeType = header.match(/:(.*?);/)?.[1] || 'application/octet-stream';
                resolve({ mimeType, data });
            };
            reader.onerror = error => reject(error);
        });
    };

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        const evidenceData = await Promise.all(
            evidenceFiles.map(fileToBase64)
        );

        const finalFormData = { ...formData };
        if (!formData.bullyingTypes.includes(BullyingType.OTHER)) {
            finalFormData.otherBullyingTypeDetail = undefined;
        }

        const fullReportData: ReportData = {
            ...finalFormData,
            evidence: evidenceData,
        };
        onSubmit(fullReportData);
    };

    const handleFetchLocation = () => {
        if (!navigator.geolocation) {
            setLocationError('이 브라우저에서는 위치 정보를 지원하지 않습니다.');
            return;
        }

        setIsFetchingLocation(true);
        setLocationError(null);

        navigator.geolocation.getCurrentPosition(
            async (position) => {
                const { latitude, longitude } = position.coords;
                try {
                    const response = await fetch(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${latitude}&lon=${longitude}&accept-language=ko`);
                    if (!response.ok) {
                        throw new Error('주소를 가져오지 못했습니다.');
                    }
                    const data = await response.json();
                    const address = data.display_name || `위도: ${latitude.toFixed(5)}, 경도: ${longitude.toFixed(5)}`;
                    setFormData(prev => ({ ...prev, location: address }));
                } catch (error) {
                    console.error('Reverse geocoding failed:', error);
                    setLocationError('주소를 가져올 수 없습니다. 직접 입력하거나 아래 위도/경도 정보를 사용해주세요.');
                    const locationString = `위도: ${latitude.toFixed(5)}, 경도: ${longitude.toFixed(5)}`;
                    setFormData(prev => ({ ...prev, location: locationString }));
                } finally {
                    setIsFetchingLocation(false);
                }
            },
            (error) => {
                switch (error.code) {
                    case error.PERMISSION_DENIED:
                        setLocationError('위치 정보 접근 권한이 거부되었습니다. 브라우저 설정을 확인해주세요.');
                        break;
                    case error.POSITION_UNAVAILABLE:
                        setLocationError('현재 위치 정보를 가져올 수 없습니다.');
                        break;
                    case error.TIMEOUT:
                        setLocationError('위치 정보를 가져오는 데 시간이 초과되었습니다.');
                        break;
                    default:
                        setLocationError('알 수 없는 오류로 위치 정보를 가져오지 못했습니다.');
                        break;
                }
                setIsFetchingLocation(false);
            },
            {
                enableHighAccuracy: true,
                timeout: 10000,
                maximumAge: 0,
            }
        );
    };

    const isFormValid =
        formData.school.trim().length > 0 &&
        formData.incidentDate.trim().length > 0 &&
        formData.location.trim().length > 0 &&
        formData.description.trim().length >= 20 &&
        evidenceFiles.length > 0;

    return (
        <div className="w-full max-w-2xl mx-auto bg-white dark:bg-gray-800 shadow-xl rounded-2xl p-4 transition-all duration-300">
            <div className="text-center mb-4 sm:mb-6">
                <ShieldCheckIcon className="w-10 h-10 sm:w-12 sm:h-12 text-amber-800 mx-auto mb-2 sm:mb-3" />
                <h1 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white">학교 폭력 익명 제보</h1>
                <p className="text-xs sm:text-sm text-gray-500 dark:text-gray-400 mt-1">여러분의 용기가 더 나은 학교를 만듭니다. 모든 제보는 철저히 익명으로 처리됩니다.</p>
            </div>

            <form onSubmit={handleSubmit} className="space-y-3">
                <div className="bg-blue-50 dark:bg-blue-900/30 p-4 rounded-lg mb-4 border border-blue-100 dark:border-blue-800">
                    <label htmlFor="victimName" className="block text-sm font-bold text-gray-800 dark:text-gray-100 mb-1">
                        피해자 이름 (선택)
                    </label>
                    <input 
                        type="text" 
                        name="victimName" 
                        id="victimName" 
                        value={formData.victimName} 
                        onChange={handleInputChange} 
                        className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-amber-600 focus:border-amber-600 dark:bg-gray-700 dark:border-gray-600 dark:text-white" 
                        placeholder="예: 홍길동" 
                    />
                    <div className="mt-2 text-xs text-blue-700 dark:text-blue-300 flex items-start gap-2">
                        <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 flex-shrink-0 mt-0.5" viewBox="0 0 20 20" fill="currentColor">
                            <path fillRule="evenodd" d="M18 10a8 8 0 11-16 0 8 8 0 0116 0zm-7-4a1 1 0 11-2 0 1 1 0 012 0zM9 9a1 1 0 000 2v3a1 1 0 001 1h1a1 1 0 100-2v-3a1 1 0 00-1-1H9z" clipRule="evenodd" />
                        </svg>
                        <p>
                            입력하신 이름은 정확한 사실 확인을 위한 참고용입니다. <br/>
                            <strong>신고가 접수되었을 때, 피해자 이름은 절대 언급되거나 공개되지 않습니다.</strong> 안심하고 작성해주세요.
                        </p>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                        <label htmlFor="school" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">학교명 <span className="text-red-500">*</span></label>
                        <input type="text" name="school" id="school" value={formData.school} onChange={handleInputChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-amber-600 focus:border-amber-600 dark:bg-gray-700 dark:border-gray-600 dark:text-white" placeholder="예: 행복중학교" />
                    </div>
                    <div>
                        <label htmlFor="incidentDate" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">발생 일시 <span className="text-red-500">*</span></label>
                        <input type="text" name="incidentDate" id="incidentDate" value={formData.incidentDate} onChange={handleInputChange} required className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-amber-600 focus:border-amber-600 dark:bg-gray-700 dark:border-gray-600 dark:text-white" placeholder="예: 3월 15일 오후 2시" />
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                        <div className="flex items-center justify-between mb-1">
                            <label htmlFor="location" className="block text-sm font-medium text-gray-700 dark:text-gray-300">발생 장소 <span className="text-red-500">*</span></label>
                            <button
                                type="button"
                                onClick={handleFetchLocation}
                                disabled={isFetchingLocation}
                                className="flex items-center gap-1 text-xs font-medium text-amber-700 hover:text-amber-900 dark:text-amber-500 dark:hover:text-amber-400 disabled:opacity-50 disabled:cursor-wait"
                                aria-label="현재 위치 가져오기"
                            >
                                {isFetchingLocation ? (
                                    <>
                                        <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                        </svg>
                                        <span>가져오는 중...</span>
                                    </>
                                ) : (
                                    <>
                                        <MapPinIcon className="w-4 h-4" />
                                        <span>현재 위치 가져오기</span>
                                    </>
                                )}
                            </button>
                        </div>
                        <input type="text" name="location" id="location" value={formData.location} onChange={handleInputChange} onFocus={() => setLocationError(null)} required className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-amber-600 focus:border-amber-600 dark:bg-gray-700 dark:border-gray-600 dark:text-white" placeholder="예: 3학년 2반 교실, 운동장 뒤편" />
                        {locationError && <p className="text-red-500 text-xs mt-1">{locationError}</p>}
                    </div>
                     <div>
                        <label htmlFor="perpetrator" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">가해자 이름 (선택)</label>
                        <input type="text" name="perpetrator" id="perpetrator" value={formData.perpetrator} onChange={handleInputChange} className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-amber-600 focus:border-amber-600 dark:bg-gray-700 dark:border-gray-600 dark:text-white" placeholder="예: 김가해, 이가해 (알고 있다면)" />
                    </div>
                </div>
                
                <div>
                     <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">겪고 있는 상황을 선택해주세요 (중복 가능)</label>
                     <div className="grid grid-cols-2 md:grid-cols-3 gap-x-4 gap-y-3">
                        {Object.values(BullyingType).map(type => (
                            <BullyingTypeCheckbox 
                                key={type}
                                type={type}
                                checked={formData.bullyingTypes.includes(type)}
                                onChange={handleCheckboxChange}
                            />
                        ))}
                    </div>
                    {formData.bullyingTypes.includes(BullyingType.OTHER) && (
                        <div className="mt-4">
                            <label htmlFor="otherBullyingTypeDetail" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">기타 유형에 대해 구체적으로 작성해주세요.</label>
                            <input
                                type="text"
                                name="otherBullyingTypeDetail"
                                id="otherBullyingTypeDetail"
                                value={formData.otherBullyingTypeDetail}
                                onChange={handleInputChange}
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-amber-600 focus:border-amber-600 dark:bg-gray-700 dark:border-gray-600 dark:text-white"
                                placeholder="예: SNS 단체 대화방에서 나가게 만들기"
                            />
                        </div>
                    )}
                </div>
                
                 <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">증거 자료 첨부 <span className="text-red-500">*</span> (최소 1개, 최대 3개)</label>
                    <div className="mt-1 flex justify-center px-6 pt-2 pb-2 border-2 border-gray-300 border-dashed rounded-md dark:border-gray-600">
                        <div className="space-y-1 text-center">
                            <UploadIcon className="mx-auto h-8 w-8 text-gray-400" />
                            <div className="flex text-sm text-gray-600 dark:text-gray-400">
                                <label htmlFor="file-upload" className="relative cursor-pointer bg-white dark:bg-gray-800 rounded-md font-medium text-amber-700 hover:text-amber-600 focus-within:outline-none focus-within:ring-2 focus-within:ring-offset-2 focus-within:ring-amber-600 px-1">
                                    <span>파일 업로드</span>
                                    <input id="file-upload" name="file-upload" type="file" multiple accept="image/*,audio/*" className="sr-only" onChange={handleFileChange} />
                                </label>
                            </div>
                            <p className="text-xs text-gray-500 dark:text-gray-500">이미지(PNG, JPG) 또는 음성(MP3, WAV) 파일</p>
                        </div>
                    </div>
                    {evidenceFiles.length > 0 && (
                        <div className="mt-4 space-y-2">
                            <ul className="divide-y divide-gray-200 dark:divide-gray-700 border border-gray-200 dark:border-gray-700 rounded-md">
                                {evidenceFiles.map((file, index) => (
                                    <li key={index} className="pl-3 pr-4 py-3 flex items-center justify-between text-sm">
                                        <div className="w-0 flex-1 flex items-center">
                                            <span className="ml-2 flex-1 w-0 truncate text-gray-700 dark:text-gray-300">{file.name}</span>
                                        </div>
                                        <div className="ml-4 flex-shrink-0">
                                            <button type="button" onClick={() => removeFile(index)} className="font-medium text-red-600 hover:text-red-500">
                                                삭제
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    )}
                </div>

                <div>
                    <label htmlFor="description" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">
                        상황 설명 <span className="text-red-500">*</span>
                        <span className="text-xs text-gray-500 dark:text-gray-400 ml-2">(최소 20자 이상)</span>
                    </label>
                    <textarea name="description" id="description" value={formData.description} onChange={handleInputChange} rows={3} required minLength={20} className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-amber-600 focus:border-amber-600 dark:bg-gray-700 dark:border-gray-600 dark:text-white" placeholder="누가, 언제, 어디서, 어떻게 괴롭혔는지 구체적으로 작성해주세요. 목격한 내용도 괜찮습니다."></textarea>
                </div>
                
                <button 
                    type="submit" 
                    disabled={!isFormValid || isLoading}
                    className="w-full flex items-center justify-center gap-2 px-6 py-2.5 border border-transparent text-base font-medium rounded-lg shadow-lg text-white bg-amber-800 hover:bg-amber-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all duration-300"
                >
                    {isLoading ? (
                        <>
                            <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                            <span>AI 분석 중...</span>
                        </>
                    ) : (
                        <>
                            <SendIcon className="w-5 h-5" />
                            <span>AI 분석 및 제보 제출</span>
                        </>
                    )}
                </button>
            </form>
        </div>
    );
};

export default ReportForm;
