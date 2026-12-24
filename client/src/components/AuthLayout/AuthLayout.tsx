import "./AuthLayout.css"
import type { ReactNode } from "react";
import TraceForgeLogo from "../TraceForgeLogo/TraceForgeLogo";

interface AuthLayoutProps {
    children: ReactNode
}

export default function AuthLayout({ children }: AuthLayoutProps) {

    return (
        <div className="auth-layout">
            <section className="auth-branding">
                <TraceForgeLogo />
                <h1>TraceForge</h1>
                <p>Intelligence forged from data.</p>
            </section>
            <section className="auth-content">
                { children }
            </section>
        </div>
    )
}