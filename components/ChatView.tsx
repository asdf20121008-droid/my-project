import React from 'react';
import ChatBubbleIcon from './icons/ChatBubbleIcon';

const ChatView: React.FC = () => {
    return (
        <div className="w-full max-w-2xl mx-auto bg-white dark:bg-gray-800 shadow-xl rounded-2xl p-6 text-center animate-fade-in">
            <ChatBubbleIcon className="w-12 h-12 text-amber-800 mx-auto mb-4" />
            <h1 className="text-2xl font-bold text-gray-800 dark:text-white">학교 채팅</h1>
            <p className="mt-4 text-gray-600 dark:text-gray-400">
                이 기능은 현재 준비 중입니다. <br/> 곧 멋진 모습으로 찾아올게요!
            </p>
        </div>
    );
};

export default ChatView;
