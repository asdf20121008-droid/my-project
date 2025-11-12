
import React, { useState } from 'react';
import type { User } from 'firebase/auth';
import { signInWithEmailAndPassword, createUserWithEmailAndPassword } from 'firebase/auth';
import { auth, saveUserInfo, isFirebaseConfigured } from '../services/firebase';
import ShieldCheckIcon from './icons/ShieldCheckIcon';

interface AuthViewProps {
    onAuthSuccess: (user: User) => void;
}

// Type for locally stored user data
interface LocalUser {
    uid: string;
    email: string;
    password: string; // In a real app, never store passwords in plain text/local storage
    phoneNumber: string;
    createdAt: string;
}

const LOCAL_USERS_KEY = 'mind_helper_local_users';

const AuthView: React.FC<AuthViewProps> = ({ onAuthSuccess }) => {
    const [isLoginView, setIsLoginView] = useState(true);
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [phoneNumber, setPhoneNumber] = useState('');
    const [isPrivacyAgreed, setIsPrivacyAgreed] = useState(false);
    
    const [error, setError] = useState<string | null>(null);
    const [isLoading, setIsLoading] = useState(false);

    // Helper to get local users
    const getLocalUsers = (): LocalUser[] => {
        try {
            const data = localStorage.getItem(LOCAL_USERS_KEY);
            return data ? JSON.parse(data) : [];
        } catch (e) {
            return [];
        }
    };

    // Helper to save local user
    const saveLocalUser = (user: LocalUser) => {
        const users = getLocalUsers();
        users.push(user);
        localStorage.setItem(LOCAL_USERS_KEY, JSON.stringify(users));
    };

    // Helper to create a mock Firebase User object
    const createMockUser = (localUser: LocalUser): User => {
        return {
            uid: localUser.uid,
            email: localUser.email,
            displayName: null,
            emailVerified: false,
            isAnonymous: false,
            metadata: {},
            providerData: [],
            refreshToken: '',
            tenantId: null,
            delete: async () => {},
            getIdToken: async () => 'mock-token',
            getIdTokenResult: async () => ({} as any),
            reload: async () => {},
            toJSON: () => ({}),
            phoneNumber: localUser.phoneNumber,
        } as unknown as User;
    };

    // Error Message Translator
    const getErrorMessage = (code: string) => {
        switch (code) {
            case 'auth/invalid-email': return '이메일 주소 형식이 올바르지 않습니다.';
            case 'auth/user-disabled': return '비활성화된 계정입니다. 관리자에게 문의하세요.';
            case 'auth/user-not-found': return '가입되지 않은 이메일입니다. 회원가입을 진행해주세요.';
            case 'auth/wrong-password': return '비밀번호가 일치하지 않습니다. 다시 확인해주세요.';
            case 'auth/invalid-credential': 
            case 'auth/invalid-login-credentials':
                return '이메일이 존재하지 않거나 비밀번호가 일치하지 않습니다.';
            case 'auth/email-already-in-use': return '이미 가입된 이메일입니다. 로그인 화면에서 로그인해주세요.';
            case 'auth/weak-password': return '비밀번호는 최소 6자 이상이어야 합니다.';
            case 'auth/network-request-failed': return '네트워크 연결이 불안정합니다. 인터넷 상태를 확인해주세요.';
            case 'auth/too-many-requests': return '너무 많은 시도가 감지되었습니다. 잠시 후 다시 시도해주세요.';
            case 'auth/operation-not-allowed': return '로그인 설정 오류: 이 로그인 방식이 활성화되지 않았습니다.';
            case 'auth/invalid-api-key': 
            case 'auth/api-key-not-valid':
                return '시스템 설정 오류: Firebase API Key가 유효하지 않습니다.';
            default: return `로그인 실패 (${code})`;
        }
    };

    // Local Login Logic
    const performLocalLogin = () => {
        const localUsers = getLocalUsers();
        const foundUser = localUsers.find(u => u.email === email);

        if (foundUser) {
            if (foundUser.password === password) {
                onAuthSuccess(createMockUser(foundUser));
                return true;
            } else {
                setError("비밀번호가 일치하지 않습니다.");
                return false;
            }
        } else {
            setError("가입되지 않은 이메일입니다. 회원가입을 진행해주세요.");
            return false;
        }
    };

    // Local Signup Logic
    const performLocalSignup = () => {
        const localUsers = getLocalUsers();
        
        // Strict duplicate check
        if (localUsers.some(u => u.email === email)) {
            setError("이미 가입된 이메일입니다. 로그인 화면에서 로그인해주세요.");
            return false;
        }

        const newUser: LocalUser = {
            uid: 'local-' + Date.now(),
            email: email,
            password: password,
            phoneNumber: phoneNumber,
            createdAt: new Date().toISOString()
        };
        
        saveLocalUser(newUser);
        onAuthSuccess(createMockUser(newUser));
        return true;
    };

    // Login Handler
    const handleLogin = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        if (!email || !password) {
            setError("이메일과 비밀번호를 입력해주세요.");
            setIsLoading(false);
            return;
        }

        // 1. Preemptive Check: If Firebase is not validly configured, go straight to local fallback
        if (!isFirebaseConfigured) {
            console.warn("Firebase not configured, using local auth fallback.");
            performLocalLogin();
            setIsLoading(false);
            return;
        }

        // 2. Attempt Firebase Login
        try {
            const userCredential = await signInWithEmailAndPassword(auth, email, password);
            onAuthSuccess(userCredential.user);
        } catch (error: any) {
            // 3. Fallback on error: If key is invalid despite checks, or other config errors
            const errorCode = error?.code;
            const errorMessage = error?.message || '';
            
            if (
                errorCode === 'auth/api-key-not-valid' || 
                errorCode === 'auth/invalid-api-key' || 
                errorCode === 'auth/internal-error' ||
                errorMessage.includes('auth/api-key-not-valid') ||
                errorMessage.includes('api-key')
            ) {
                console.warn("Firebase Auth failed (API Key), attempting local fallback...");
                performLocalLogin();
            } else {
                console.error("Login Error:", error);
                setError(getErrorMessage(errorCode || ''));
            }
        } finally {
            setIsLoading(false);
        }
    };

    // Signup Handler
    const handleSignup = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsLoading(true);
        setError(null);

        if (!email || !password) {
            setError("이메일과 비밀번호를 입력해주세요.");
            setIsLoading(false);
            return;
        }

        if (!phoneNumber) {
            setError("전화번호를 입력해주세요.");
            setIsLoading(false);
            return;
        }

        // Phone number validation (010-xxxx-xxxx format)
        const phoneRegex = /^01[016789]-([0-9]{3,4})-([0-9]{4})$/;
        if (!phoneRegex.test(phoneNumber)) {
            setError("올바른 전화번호 형식이 아닙니다. (예: 010-1234-5678)");
            setIsLoading(false);
            return;
        }
        
        if (!isPrivacyAgreed) {
             setError("개인정보 수집 및 이용 약관에 동의해야 가입할 수 있습니다.");
             setIsLoading(false);
             return;
        }

        // 1. Preemptive Check
        if (!isFirebaseConfigured) {
             console.warn("Firebase not configured, using local auth fallback.");
             performLocalSignup();
             setIsLoading(false);
             return;
        }

        // 2. Attempt Firebase Signup
        try {
            const userCredential = await createUserWithEmailAndPassword(auth, email, password);
            // Save additional user info (phone number) to Realtime Database
            try {
                await saveUserInfo(userCredential.user, phoneNumber);
            } catch (dbError) {
                console.error("DB Error:", dbError);
            }
            onAuthSuccess(userCredential.user);
        } catch (error: any) {
             // 3. Fallback on error
             const errorCode = error?.code;
             const errorMessage = error?.message || '';

             if (
                errorCode === 'auth/api-key-not-valid' || 
                errorCode === 'auth/invalid-api-key' || 
                errorCode === 'auth/internal-error' ||
                errorMessage.includes('auth/api-key-not-valid') ||
                errorMessage.includes('api-key')
            ) {
                console.warn("Firebase Signup failed (API Key), attempting local fallback...");
                performLocalSignup();
            } else {
                console.error("Signup Error:", error);
                setError(getErrorMessage(errorCode || ''));
            }
        } finally {
            setIsLoading(false);
        }
    };

    const toggleView = () => {
        setIsLoginView(!isLoginView);
        setError(null);
        setEmail('');
        setPassword('');
        setPhoneNumber('');
        setIsPrivacyAgreed(false);
    };

    const handlePhoneNumberChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const rawValue = e.target.value.replace(/[^0-9]/g, '');
        let formattedValue = rawValue;
        
        // Auto-format as 010-xxxx-xxxx
        if (rawValue.length > 3 && rawValue.length <= 7) {
            formattedValue = `${rawValue.slice(0, 3)}-${rawValue.slice(3)}`;
        } else if (rawValue.length > 7) {
            formattedValue = `${rawValue.slice(0, 3)}-${rawValue.slice(3, 7)}-${rawValue.slice(7, 11)}`;
        }
        
        // Limit length to standard mobile number length (11 digits + 2 hyphens = 13)
        if (formattedValue.length <= 13) {
            setPhoneNumber(formattedValue);
        }
    };

    return (
        <div className="min-h-screen flex items-center justify-center bg-transparent p-4">
            <div className="w-full max-w-md mx-auto bg-white dark:bg-gray-800 shadow-xl rounded-2xl p-6 sm:p-8 animate-fade-in">
                <div className="text-center mb-6">
                    <ShieldCheckIcon className="w-12 h-12 text-amber-800 mx-auto mb-3" />
                    <h1 className="text-2xl font-bold text-gray-800 dark:text-white">{isLoginView ? '로그인' : '회원가입'}</h1>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">너를 위한 학폭 도우미</p>
                </div>

                <form onSubmit={isLoginView ? handleLogin : handleSignup} className="space-y-4">
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">이메일</label>
                        <input type="email" name="email" id="email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-amber-600 focus:border-amber-600 dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                    </div>
                    <div>
                        <label htmlFor="password" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">비밀번호</label>
                        <input type="password" name="password" id="password" value={password} onChange={(e) => setPassword(e.target.value)} required className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-amber-600 focus:border-amber-600 dark:bg-gray-700 dark:border-gray-600 dark:text-white" />
                    </div>

                    {!isLoginView && (
                        <div>
                            <label htmlFor="phoneNumber" className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1">전화번호</label>
                            <input 
                                type="tel" 
                                name="phoneNumber" 
                                id="phoneNumber" 
                                value={phoneNumber} 
                                onChange={handlePhoneNumberChange} 
                                placeholder="010-1234-5678"
                                required 
                                className="w-full px-4 py-2 border border-gray-300 rounded-lg shadow-sm focus:ring-amber-600 focus:border-amber-600 dark:bg-gray-700 dark:border-gray-600 dark:text-white" 
                            />
                             <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">본인 확인 및 긴급 연락을 위해 사용됩니다.</p>
                        </div>
                    )}
                    
                    {!isLoginView && (
                        <div className="bg-gray-50 dark:bg-gray-900/50 p-3 rounded-lg border border-gray-200 dark:border-gray-700">
                            <div className="flex items-start gap-2 mb-2">
                                <input 
                                    type="checkbox" 
                                    id="privacy" 
                                    checked={isPrivacyAgreed} 
                                    onChange={(e) => setIsPrivacyAgreed(e.target.checked)} 
                                    className="mt-1 h-4 w-4 text-amber-600 focus:ring-amber-500 border-gray-300 rounded"
                                />
                                <label htmlFor="privacy" className="text-sm text-gray-700 dark:text-gray-300 font-medium cursor-pointer">
                                    개인정보 수집 및 이용 동의 (필수)
                                </label>
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400 pl-6 leading-relaxed">
                                본 서비스 이용을 위해 이메일 주소와 전화번호를 수집 및 이용하며, 수집된 정보는 회원 탈퇴 시까지 보관됩니다. 동의하지 않을 경우 회원가입이 불가능합니다.
                            </div>
                        </div>
                    )}

                    {error && <p className="text-red-500 text-sm text-center bg-red-50 dark:bg-red-900/20 p-2 rounded break-keep">{error}</p>}

                    <button
                        type="submit"
                        disabled={isLoading}
                        className="w-full flex items-center justify-center gap-2 px-6 py-2.5 border border-transparent text-base font-medium rounded-lg shadow-lg text-white bg-amber-800 hover:bg-amber-900 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-amber-600 disabled:bg-gray-400 disabled:cursor-not-allowed transition-all duration-300"
                    >
                        {isLoading ? (
                            <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                            </svg>
                        ) : (isLoginView ? '로그인' : '동의하고 회원가입')}
                    </button>
                </form>

                <div className="mt-6 text-center space-y-4">
                    <button onClick={toggleView} className="text-sm font-medium text-amber-700 hover:text-amber-900 dark:text-amber-500 dark:hover:text-amber-400 block w-full">
                        {isLoginView ? '계정이 없으신가요? 회원가입' : '이미 계정이 있으신가요? 로그인'}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default AuthView;
