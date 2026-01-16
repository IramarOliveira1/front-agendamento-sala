"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import api from "../services/api";
import Cookie from 'js-cookie';
import axios from "axios";
import { message } from "antd";

interface LoginValues {
    email?: string;
    password?: string;
}

interface AuthContextData {
    user: Client | null;
    token: string | null;
    isAuthenticated: boolean;
    isVerifying: boolean;
    login(data: LoginValues): Promise<void>;
    logout(): void;
    updateUser(data: Client): Promise<void>;
}

interface Client {
    id: number;
    name: string;
    surname: string;
    email: string;
    isAdmin: boolean;
}

const AuthContext = createContext<AuthContextData>({} as AuthContextData);

export function AuthProvider({ children }: { children: React.ReactNode }) {
    const router = useRouter();
    const [user, setUser] = useState<Client | null>(null);
    const [token, setToken] = useState<string | null>(null);
    const [isVerifying, setIsVerifying] = useState(true);

    const logout = useCallback(() => {
        setUser(null);
        setToken(null);
        localStorage.clear();
        Cookie.remove('token', { path: '/' });
        Cookie.remove('isAdmin', { path: '/' });
        setIsVerifying(false);


        router.replace('/');
    }, [router]);

    useEffect(() => {
        async function validateSession() {
            const storedToken = Cookie.get('token');

            if (storedToken) {
                try {
                    api.defaults.headers.common['Authorization'] = `Bearer ${storedToken}`;

                    const response = await api.get('/me');

                    setToken(storedToken);
                    setUser(response.data.client);

                    Cookie.set('isAdmin', String(response.data.client.isAdmin), { expires: 1, path: '/' });
                    localStorage.setItem("user", JSON.stringify(response.data.client));
                    localStorage.setItem("token", storedToken);
                } catch (error) {
                    console.error("Falha na validação do token:", error);
                    logout();
                }
            }

            setIsVerifying(false);
        }

        validateSession();
    }, [logout]);

    async function login({ email, password }: LoginValues) {
        try {
            const response = await api.post('/login', { email, password });

            localStorage.setItem("token", response.data.token);
            localStorage.setItem("user", JSON.stringify(response.data.client));
            Cookie.set('token', response.data.token, { expires: 1, path: '/' });
            Cookie.set('isAdmin', String(response.data.client.isAdmin), { expires: 1, path: '/' });

            setToken(response.data.token);
            setUser(response.data.client);

            router.push("/agendamentos");
        } catch (error: unknown) {
            if (axios.isAxiosError(error)) {
                message.error(error.response?.data?.message ?? "Erro ao fazer login");
            } else {
                message.error("Ocorreu um erro inesperado.");
            }
        }
    }

    async function updateUser(data: Client) {
        setUser(data);
    }

    return (
        <AuthContext.Provider
            value={{
                user,
                token,
                isAuthenticated: !!user,
                isVerifying,
                login,
                logout,
                updateUser
            }}
        >
            {isVerifying ? (
                <div className="flex h-screen items-center justify-center">
                    <span>Validando acesso...</span>
                </div>
            ) : (
                children
            )}
        </AuthContext.Provider>
    );
}

export function useAuth() {
    return useContext(AuthContext);
}
