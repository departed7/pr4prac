import React, { createContext, useState, useContext, useEffect } from 'react';

const AuthContext = createContext();

export const useAuth = () => {
    return useContext(AuthContext);
};

export const AuthProvider = ({ children }) => {
    const [currentUser, setCurrentUser] = useState(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        const storedAuth = localStorage.getItem('marmeladAuth');
        if (storedAuth) {
            try {
                const userData = JSON.parse(storedAuth);
                setCurrentUser(userData);
            } catch (error) {
                localStorage.removeItem('marmeladAuth');
            }
        }
        setIsLoading(false);
    }, []);

    const signIn = async (email, password) => {
        try {
            const response = await fetch('http://localhost:5000/api/auth/signin', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({ email, password }),
            });
            
            const result = await response.json();
            
            if (response.ok) {
                const userWithToken = {
                    ...result.userInfo,
                    token: result.authToken
                };
                setCurrentUser(userWithToken);
                localStorage.setItem('marmeladAuth', JSON.stringify(userWithToken));
                return { success: true };
            } else {
                return { success: false, message: result.message || 'Ошибка входа' };
            }
        } catch (err) {
            return { success: false, message: 'Проблемы с подключением' };
        }
    };

    const signUp = async (userInfo) => {
        try {
            const response = await fetch('http://localhost:5000/api/auth/signup', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(userInfo),
            });
            
            const result = await response.json();
            
            if (response.ok) {
                const newUser = {
                    ...result.userInfo,
                    token: result.authToken
                };
                setCurrentUser(newUser);
                localStorage.setItem('marmeladAuth', JSON.stringify(newUser));
                return { success: true };
            } else {
                return { success: false, message: result.message || 'Ошибка регистрации' };
            }
        } catch (err) {
            return { success: false, message: 'Проблемы с подключением' };
        }
    };

    const signOut = () => {
        setCurrentUser(null);
        localStorage.removeItem('marmeladAuth');
    };

    const authData = {
        currentUser,
        signIn,
        signUp,
        signOut,
        isLoading
    };

    return (
        <AuthContext.Provider value={authData}>
            {children}
        </AuthContext.Provider>
    );
};

export default AuthContext;