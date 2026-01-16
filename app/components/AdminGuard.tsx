"use client";

import { useAuth } from "@/contexts/AuthContext";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

export function AdminGuard({ children }: { children: React.ReactNode }) {
    const { user, isVerifying } = useAuth();
    const router = useRouter();

    useEffect(() => {
        if (!isVerifying && (!user || !user.isAdmin)) {
            router.replace("/agendamentos");
        }
    }, [user, isVerifying, router]);

    if (!user || !user.isAdmin) {
        return (
            <div className="flex h-screen items-center justify-center">
                <span>Validando acesso...</span>
            </div>
        );
    }

    return <>{children}</>;
}