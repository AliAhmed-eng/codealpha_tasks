import { useState } from "react";
import { Link } from "react-router-dom";
import PwaInstallButton from "./PwaInstallButton";

export default function LandingNavbar() {
    const [menuOpen, setMenuOpen] = useState(false);

    return (
        <nav className="landing-navbar">
            <div className="landing-nav-inner">
                <Link to="/" className="landing-nav-logo" onClick={() => setMenuOpen(false)}>
                    <svg width="28" height="28" viewBox="0 0 32 32" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <rect width="32" height="32" rx="8" fill="url(#logo_grad)" />
                        <path d="M8 22V10L16 18L24 10V22" stroke="white" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                        <defs>
                            <linearGradient id="logo_grad" x1="0" y1="0" x2="32" y2="32">
                                <stop stopColor="#7c3aed" />
                                <stop offset="1" stopColor="#a78bfa" />
                            </linearGradient>
                        </defs>
                    </svg>
                    <span>Aetris</span>
                </Link>

                <div className={`landing-nav-links ${menuOpen ? "open" : ""}`}>
                    <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
                    <a href="#about" onClick={() => setMenuOpen(false)}>About</a>
                </div>

                <div className="landing-nav-right">
                    <PwaInstallButton className="landing-nav-cta" />
                    <Link to="/login" className="landing-nav-cta" onClick={() => setMenuOpen(false)}>
                        Get Started
                    </Link>
                    <button
                        className={`landing-hamburger ${menuOpen ? "open" : ""}`}
                        onClick={() => setMenuOpen((prev) => !prev)}
                        aria-label="Toggle menu"
                    >
                        <span /><span /><span />
                    </button>
                </div>
            </div>
            {menuOpen && <div className="landing-nav-overlay" onClick={() => setMenuOpen(false)} />}
        </nav>
    );
}
