import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
    const token = request.cookies.get("token")?.value;
    const isAdmin = request.cookies.get("isAdmin")?.value === "true";
    const { pathname } = request.nextUrl;

    const publicRoutes = ["/", "/cadastro", "/login",];

    if (token && publicRoutes.includes(pathname)) {
        return NextResponse.redirect(new URL("/agendamentos", request.url));
    }

    if (!token && !publicRoutes.includes(pathname)) {
        return NextResponse.redirect(new URL("/", request.url));
    }

    const adminOnlyRoutes = ["/clientes", "/salas"];
    const isTryingToAccessAdmin = adminOnlyRoutes.some(route => pathname.startsWith(route));

    if (isTryingToAccessAdmin && !isAdmin) {
        return NextResponse.redirect(new URL("/agendamentos", request.url));
    }

    if (isAdmin && pathname.startsWith("/minha-conta")) {
        return NextResponse.redirect(new URL("/agendamentos", request.url));
    }

    return NextResponse.next();
}

export const config = {
    matcher: [
        "/",
        "/login",
        "/cadastro",
        "/agendamentos/:path*",
        "/clientes/:path*",
        "/salas/:path*",
        "/logs/:path*",
        "/minha-conta/:path*",
    ],
};