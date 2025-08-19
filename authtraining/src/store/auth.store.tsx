import { createContext, useState, type ReactNode } from "react";

const LOCAL_STORAGE_KEY = 'authData';

export interface UserData {
    id: string;
    username: string;
    password: string;
    email: string;
}

interface AuthData {
    user: UserData;
    token: string;
    refreshToken?: string;
}

interface AuthStateProps {
    isAuthenticated: boolean;
    userId: string | null;
    userData: UserData | null;
    login: (userData: UserData, token: string) => void;
    logout: () => void;
    checkAuth: () => boolean;
    getToken: () => string | null;
}

export const AuthStore = createContext<AuthStateProps | undefined>(undefined);

export const AuthStoreProvider = ({ children }: { children: ReactNode }) => {
    const [isAuthenticated, setIsAuthenticated] = useState(false);
    const [userId, setUseId] = useState<string | null>(null);
    const [userData, setUserData] = useState<UserData | null>(null);
    const [token, setToken] = useState<string | null>(null);

    const getToken = (): string | null => {
        try {
            const storedAuth = localStorage.getItem(LOCAL_STORAGE_KEY);
            if (storedAuth) {
                const authData: AuthData = JSON.parse(storedAuth);
                return authData.token || null;
            }
            return token;
        } catch (e) {
            console.error("Error getting token",e)
            return null;
        }
    };

    const checkAuth = (): boolean => {
        try {
            const storedAuth = localStorage.getItem(LOCAL_STORAGE_KEY);
            if(storedAuth) {
                const authData: AuthData = JSON.parse(storedAuth);

                if(authData && authData.user && authData.token) {
                    if (authData.refreshToken) {
                        localStorage.setItem('refreshToken', authData.refreshToken);
                    }

                    setIsAuthenticated(true);
                    setUseId(authData.user.id);
                    setUserData(authData.user);
                    setToken(authData.token);
                    return true;
                }
            }
            return false;
        } catch (e) {
            console.error("Error checking auth state:" ,e);
            localStorage.removeItem(LOCAL_STORAGE_KEY);
            localStorage.removeItem('refreshToken');
            return false;
        } 
    };
    
    const login = (user: UserData, accessToken: string) => {
            console.log('Login with user:', user);

            setIsAuthenticated(true);
            setUseId(user.id);
            setUserData(user);
            setToken(accessToken);

            const refreshToken = localStorage.getItem('refreshToken') || undefined;

            const authData : AuthData = {
                user,
                token: accessToken,
                refreshToken
            };
            localStorage.setItem(LOCAL_STORAGE_KEY, JSON.stringify(authData));
        };

        const logout = () => {
            setIsAuthenticated(false);
            setUseId(null);
            setUserData(null);
            setToken(null);
            localStorage.removeItem(LOCAL_STORAGE_KEY);
            localStorage.removeItem('refreshToken');
        };

        return (
            <AuthStore.Provider value={{
                isAuthenticated,
                userId,
                userData,
                login,
                logout,
                checkAuth,
                getToken
            }}>
                {children}
            </AuthStore.Provider>
        )


           

} 

