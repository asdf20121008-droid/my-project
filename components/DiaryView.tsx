import React, { useState, useEffect, useRef } from 'react';
import BookOpenIcon from './icons/BookOpenIcon';
import UploadIcon from './icons/UploadIcon';
import type { DiaryEntry } from '../types';

interface DiaryViewProps {
    entries: DiaryEntry[];
    onSaveEntry: (entry: DiaryEntry) => void;
    onDeleteEntry: (id: string) => void;
}

const DiaryView: React.FC<DiaryViewProps> = ({ entries, onSaveEntry, onDeleteEntry }) => {
    const [currentEntry, setCurrentEntry] = useState<DiaryEntry | null>(null);
    const [isEditing, setIsEditing] = useState<boolean>(false);
    
    // For hover-to-delete
    const [deletingEntryId, setDeletingEntryId] = useState<string | null>(null);
    const deleteTimers = useRef<{ [key: string]: number }>({});

    // Cleanup timers on unmount
    useEffect(() => {
        return () => {
            Object.values(deleteTimers.current).forEach(clearTimeout);
        };
    }, []);

    // Effect to exit edit mode if the current entry is deleted externally
    useEffect(() => {
        if (isEditing && currentEntry && !entries.find(e => e.id === currentEntry.id)) {
            setIsEditing(false);
            setCurrentEntry(null);
        }
    }, [entries]);


    const handleNewEntry = () => {
        setCurrentEntry({ id: `entry-${Date.now()}`, date: new Date().toISOString(), text: '', image: undefined });
        setIsEditing(true);
    };

    const handleSelectEntry = (entry: DiaryEntry) => {
        setCurrentEntry(entry);
        setIsEditing(true);
    };

    const handleSaveEntry = () => {
        if (!currentEntry || currentEntry.text.trim() === '') return;
        
        onSaveEntry(currentEntry);
        setIsEditing(false);
        setCurrentEntry(null);
    };

    const handleDeleteEntry = (id: string) => {
        onDeleteEntry(id);
        if (currentEntry && currentEntry.id === id) {
            setIsEditing(false);
            setCurrentEntry(null);
        }
    };

    const handleMouseEnterDelete = (id: string) => {
        setDeletingEntryId(id);
        const timerId = window.setTimeout(() => {
            handleDeleteEntry(id);
            setDeletingEntryId(null);
        }, 1000); // Changed from 2000ms to 1000ms
        deleteTimers.current[id] = timerId;
    };

    const handleMouseLeaveDelete = (id: string) => {
        if (deleteTimers.current[id]) {
            clearTimeout(deleteTimers.current[id]);
            delete deleteTimers.current[id];
        }
        setDeletingEntryId(null);
    };
    
    const handleCancelEdit = () => {
        setIsEditing(false);
        setCurrentEntry(null);
    };

    const handleTextChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        if (currentEntry) {
            setCurrentEntry({ ...currentEntry, text: e.target.value });
        }
    };

    const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0] && currentEntry) {
            const file = e.target.files[0];
            const reader = new FileReader();
            reader.readAsDataURL(file);
            reader.onload = () => {
                setCurrentEntry({ ...currentEntry, image: reader.result as string });
            };
        }
    };
    
    const removeImage = () => {
        if (currentEntry) {
            setCurrentEntry({ ...currentEntry, image: undefined });
        }
    };
    
    const sortedEntries = [...entries].sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

    if (isEditing && currentEntry) {
        return (
            <div className="w-full max-w-2xl mx-auto bg-white dark:bg-gray-800 shadow-xl rounded-2xl p-4 sm:p-6 animate-fade-in flex flex-col h-[calc(100vh-120px)] sm:h-[80vh]">
                 <h2 className="text-xl font-bold text-gray-800 dark:text-white mb-2">일기 쓰기</h2>
                 <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{new Date(currentEntry.date).toLocaleString('ko-KR')}</p>
                 <textarea
                    value={currentEntry.text}
                    onChange={handleTextChange}
                    className="w-full flex-grow px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-amber-600 focus:border-amber-600 dark:bg-gray-700 dark:border-gray-600 dark:text-white custom-scrollbar"
                    placeholder="오늘의 마음을 기록해보세요..."
                    rows={6}
                 />
                 <div className="mt-4">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">사진 첨부 (선택)</label>
                    {currentEntry.image ? (
                        <div className="relative group">
                            <img src={currentEntry.image} alt="Diary entry" className="rounded-lg max-h-48 w-auto object-cover" />
                             <button onClick={removeImage} className="absolute top-2 right-2 bg-black bg-opacity-50 text-white rounded-full p-1.5 opacity-0 group-hover:opacity-100 transition-opacity">
                                <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12" /></svg>
                            </button>
                        </div>
                    ) : (
                         <div className="mt-1 flex justify-center px-6 pt-5 pb-6 border-2 border-gray-300 border-dashed rounded-md dark:border-gray-600">
                             <div className="space-y-1 text-center">
                                 <UploadIcon className="mx-auto h-10 w-10 text-gray-400" />
                                 <div className="flex text-sm text-gray-600 dark:text-gray-400">
                                     <label htmlFor="image-upload" className="relative cursor-pointer bg-white dark:bg-gray-800 rounded-md font-medium text-amber-700 hover:text-amber-600 px-1">
                                         <span>사진 업로드</span>
                                         <input id="image-upload" name="image-upload" type="file" accept="image/*" className="sr-only" onChange={handleImageChange} />
                                     </label>
                                 </div>
                             </div>
                         </div>
                    )}
                 </div>
                 <div className="flex justify-end gap-4 mt-8">
                     <button onClick={handleCancelEdit} className="px-6 py-2 border border-gray-300 rounded-lg text-gray-700 dark:text-gray-200">취소</button>
                     <button onClick={handleSaveEntry} disabled={currentEntry.text.trim() === ''} className="px-6 py-2 bg-amber-800 text-white rounded-lg disabled:bg-gray-400">저장하기</button>
                 </div>
            </div>
        );
    }
    
    return (
         <div className="w-full max-w-2xl mx-auto bg-white dark:bg-gray-800 shadow-xl rounded-2xl p-4 sm:p-6 animate-fade-in">
             <div className="text-center mb-4 sm:mb-6">
                <BookOpenIcon className="w-10 h-10 sm:w-12 sm:h-12 text-amber-800 mx-auto mb-2 sm:mb-3" />
                <h1 className="text-xl sm:text-2xl font-bold text-gray-800 dark:text-white">나만의 마음 일기</h1>
                <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">이 공간의 모든 기록은 당신의 기기에만 안전하게 저장됩니다.</p>
            </div>

            <button onClick={handleNewEntry} className="w-full mb-4 sm:mb-6 flex items-center justify-center gap-2 px-6 py-2.5 border border-transparent text-base font-medium rounded-lg shadow-lg text-white bg-amber-800 hover:bg-amber-900">
                새 일기 쓰기
            </button>
            
            <div className="space-y-3 max-h-[40vh] overflow-y-auto custom-scrollbar pr-2">
                {sortedEntries.length === 0 ? (
                    <p className="text-center text-gray-500 dark:text-gray-400 py-8">아직 작성된 일기가 없어요.</p>
                ) : (
                    sortedEntries.map(entry => (
                        <div 
                            key={entry.id} 
                            className="rounded-lg bg-gray-50 dark:bg-gray-900/50 flex overflow-hidden group transition-all duration-300 shadow-sm hover:shadow-md hover:bg-gray-100 dark:hover:bg-gray-700/50"
                        >
                            <div 
                                onClick={() => handleSelectEntry(entry)}
                                className="flex-1 p-4 min-w-0 cursor-pointer"
                            >
                                <p className="font-semibold text-gray-800 dark:text-gray-200">{new Date(entry.date).toLocaleDateString('ko-KR')}</p>
                                <p className="text-sm text-gray-600 dark:text-gray-400 truncate">{entry.text}</p>
                            </div>
                            <div 
                                onMouseEnter={() => handleMouseEnterDelete(entry.id)}
                                onMouseLeave={() => handleMouseLeaveDelete(entry.id)}
                                className="relative flex-shrink-0 w-24 flex items-center justify-center bg-gray-200 dark:bg-gray-700 text-gray-500 dark:text-gray-400 group-hover:bg-red-500 group-hover:text-white transition-all duration-300 overflow-hidden" 
                                aria-label='일기 삭제 (1초 이상 머물 시 자동 삭제)'
                            >
                                <div className={`absolute top-0 left-0 h-full bg-red-600/70 transition-all duration-[1000ms] ease-linear ${deletingEntryId === entry.id ? 'w-full' : 'w-0'}`}></div>
                                <div className="relative z-10 flex flex-col items-center text-center">
                                    <svg xmlns="http://www.w3.org/2000/svg" className="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                    </svg>
                                    <span className={`text-xs font-bold mt-1 transition-opacity duration-300 ${deletingEntryId === entry.id ? 'opacity-100' : 'opacity-0'}`}>
                                        삭제 중...
                                    </span>
                                </div>
                            </div>
                        </div>
                    ))
                )}
            </div>
         </div>
    );
};

export default DiaryView;