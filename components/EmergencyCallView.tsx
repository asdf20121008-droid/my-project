import React, { useState, useEffect } from 'react';
import PhoneIcon from './icons/PhoneIcon';

interface EmergencyContact {
    name: string;
    number: string;
    description: string;
    requiresLocation: boolean;
}

interface EmergencyCallViewProps {
    userAddress: string | null;
    locationError: string | null;
}

const EmergencyCallView: React.FC<EmergencyCallViewProps> = ({ userAddress, locationError }) => {
    const [confirmingContact, setConfirmingContact] = useState<EmergencyContact | null>(null);
    const [isMobileDevice, setIsMobileDevice] = useState<boolean>(false);

    useEffect(() => {
        setIsMobileDevice(
            /Android|webOS|iPhone|iPad|iPod|BlackBerry|IEMobile|Opera Mini/i.test(navigator.userAgent)
        );
    }, []);

    const emergencyContacts: EmergencyContact[] = [
        { name: '경찰청', number: '112', description: '범죄 신고, 긴급 상황 발생 시', requiresLocation: true },
        { name: '소방서 / 응급의료', number: '119', description: '화재, 재난, 구조, 구급, 응급의료 상담', requiresLocation: true },
        { name: '학교폭력 신고센터', number: '117', description: '학교폭력, 사이버폭력 상담 및 신고', requiresLocation: false },
        { name: '자살예방 상담전화', number: '1393', description: '24시간 위기 상담', requiresLocation: false },
    ];

    const handleCallClick = (contact: EmergencyContact) => {
        setConfirmingContact(contact);
    };

    const handleConfirmCall = () => {
        if (confirmingContact) {
            window.location.href = `tel:${confirmingContact.number}`;
        }
        setConfirmingContact(null);
    };
    
    const handleCancelCall = () => {
        setConfirmingContact(null);
    };


    return (
        <>
            <div className="w-full max-w-2xl mx-auto bg-white dark:bg-gray-800 shadow-xl rounded-2xl p-4 sm:p-6 animate-fade-in">
                <div className="text-center mb-4 sm:mb-6">
                    <PhoneIcon className="w-10 h-10 sm:w-12 sm:h-12 text-red-500 mx-auto mb-2 sm:mb-3" />
                    <h1 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white">긴급 전화</h1>
                </div>
                <div className="space-y-4">
                    {emergencyContacts.map((contact, index) => (
                        <div key={index} className="bg-gray-50 dark:bg-gray-900/50 p-3 rounded-lg flex items-center justify-between shadow-sm">
                            <div>
                                <h2 className="text-base font-semibold text-gray-800 dark:text-gray-200">{contact.name}</h2>
                                <p className="text-xs text-gray-600 dark:text-gray-400">{contact.description}</p>
                                <p className="text-xl font-bold text-amber-700 dark:text-amber-500 mt-1">{contact.number}</p>
                            </div>
                            <button
                                onClick={() => handleCallClick(contact)}
                                aria-label={`${contact.name}에 전화 걸기`}
                                className="flex items-center justify-center gap-2 px-3 py-1.5 border border-transparent text-sm font-medium rounded-lg shadow-md text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-transform transform hover:scale-105"
                            >
                                <PhoneIcon className="w-5 h-5" />
                                <span>전화 걸기</span>
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            {confirmingContact && (
                <div 
                    className="fixed inset-0 bg-black bg-opacity-60 flex items-center justify-center z-50 animate-fade-in"
                    aria-modal="true"
                    role="dialog"
                    onClick={handleCancelCall}
                >
                    <div 
                        className="bg-white dark:bg-gray-800 rounded-xl p-4 max-w-sm w-full mx-4 shadow-2xl transform transition-all"
                        onClick={(e) => e.stopPropagation()}
                    >
                        {isMobileDevice ? (
                             <>
                                <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-2">전화 연결 확인</h2>
                                <p className="text-sm text-gray-600 dark:text-gray-300 mb-3">
                                    기기의 전화 앱을 열어 <span className="font-semibold text-gray-800 dark:text-gray-100">{confirmingContact.name} ({confirmingContact.number})</span>(으)로 전화를 겁니다. 계속하시겠습니까?
                                </p>

                                {confirmingContact.requiresLocation && (
                                    <div className="mb-4 p-3 bg-amber-50 dark:bg-amber-900/50 border border-amber-200 dark:border-amber-800 rounded-lg text-sm text-amber-800 dark:text-amber-200">
                                        <p className="font-semibold mb-1">📞 통화 시, 현재 위치를 알려주세요!</p>
                                        {userAddress && !locationError ? (
                                            <p>{userAddress}</p>
                                        ) : (
                                            <p className="text-yellow-600 dark:text-yellow-400">{locationError || "위치 정보를 가져오는 중..."}</p>
                                        )}
                                    </div>
                                )}
                                
                                <p className="text-xs text-gray-500 dark:text-gray-400 mb-4">
                                    '전화 걸기'를 누르면 통신사 요금제에 따라 통화료가 발생할 수 있습니다.
                                </p>

                                <div className="flex justify-end gap-3">
                                    <button 
                                        onClick={handleCancelCall} 
                                        className="px-5 py-2 border border-gray-300 text-sm font-medium rounded-lg shadow-sm text-gray-700 dark:text-gray-200 bg-white dark:bg-gray-700 hover:bg-gray-50 dark:hover:bg-gray-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-600 transition-all duration-200"
                                    >
                                        취소
                                    </button>
                                    <button 
                                        onClick={handleConfirmCall} 
                                        className="px-5 py-2 border border-transparent text-sm font-medium rounded-lg shadow-lg text-white bg-red-600 hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500 transition-all duration-200"
                                    >
                                        전화 걸기
                                    </button>
                                </div>
                            </>
                        ) : (
                            <>
                                <h2 className="text-lg font-bold text-gray-900 dark:text-white mb-3 text-center">긴급 전화 안내</h2>
                                <p className="text-sm text-gray-600 dark:text-gray-300 mb-4 text-center">
                                    PC에서는 통화 기능을 지원 하지 않습니다.<br/>도움이 필요하시면 아래 번호로 직접 전화해주세요.
                                </p>
                                <div className="my-4 text-center bg-gray-100 dark:bg-gray-700/50 p-3 rounded-lg">
                                    <p className="text-sm font-medium text-gray-600 dark:text-gray-300">{confirmingContact.name}</p>
                                    <p className="text-3xl font-bold text-amber-700 dark:text-amber-500 tracking-wider my-1">
                                        {confirmingContact.number}
                                    </p>
                                </div>
                                <div className="flex justify-center mt-6">
                                    <button 
                                        onClick={handleCancelCall} 
                                        className="px-8 py-2.5 w-full border border-transparent text-base font-medium rounded-lg shadow-md text-white bg-amber-800 hover:bg-amber-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-600 transition-all duration-300"
                                    >
                                        확인
                                    </button>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            )}
        </>
    );
};

export default EmergencyCallView;