import { Link } from "react-router-dom";
import LandingNavbar from "../components/LandingNavbar";
import "./Landing.css";

function FeatureCard({ icon, title, desc }) {
    return (
        <div className="feature-card">
            <div className="feature-icon">{icon}</div>
            <h3>{title}</h3>
            <p>{desc}</p>
        </div>
    );
}

function Particle({ index }) {
    const size = 3 + (index % 4);
    const left = ((index * 13 + 7) % 100);
    const delay = (index * 0.7) % 5;
    const duration = 8 + (index % 5) * 2;
    return (
        <div
            className="particle"
            style={{
                width: size,
                height: size,
                left: `${left}%`,
                bottom: "-10px",
                animationDelay: `${delay}s`,
                animationDuration: `${duration}s`,
            }}
        />
    );
}

export default function Landing() {
    const features = [
        { icon: "🔒", title: "Secure", desc: "Industry-standard authentication" },
        { icon: "⚡", title: "Fast", desc: "Optimized backend and frontend" },
        { icon: "👥", title: "Social", desc: "Posts, comments, likes and follows" },
        { icon: "🛡", title: "Reliable", desc: "Built for stability and scalability" },
    ];

    return (
        <div className="landing">
            <div className="landing-bg">
                <div className="orb orb-1" />
                <div className="orb orb-2" />
                <div className="orb orb-3" />
                <div className="grid-pattern" />
                {Array.from({ length: 20 }, (_, i) => (
                    <Particle key={i} index={i} />
                ))}
            </div>

            <LandingNavbar />

            <main className="landing-hero">
                <div className="hero-badge">
                    <span className="hero-badge-dot" />
                    Now in beta
                </div>

                <h1 className="hero-title">
                    Welcome to <span className="hero-gradient">Aetris</span>
                </h1>

                <p className="hero-subtitle">
                    A secure, modern social platform built with speed, simplicity and reliability.
                </p>

                <div className="hero-actions">
                    <Link to="/login" className="hero-btn hero-btn-primary">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                            <polyline points="10 17 15 12 10 7" />
                            <line x1="15" y1="12" x2="3" y2="12" />
                        </svg>
                        Sign In
                    </Link>
                    <Link to="/register" className="hero-btn hero-btn-secondary">
                        <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                            <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                            <circle cx="8.5" cy="7" r="4" />
                            <line x1="20" y1="8" x2="20" y2="14" />
                            <line x1="23" y1="11" x2="17" y2="11" />
                        </svg>
                        Create Account
                    </Link>
                </div>

                <div className="hero-scroll" id="features">
                    <span>Explore features</span>
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <path d="M6 9l6 6 6-6" />
                    </svg>
                </div>
            </main>

            <section className="features-section" id="about">
                <h2 className="features-heading">Why choose <span className="hero-gradient">Aetris</span>?</h2>
                <p className="features-sub">Everything you need in a modern social platform</p>
                <div className="features-grid">
                    {features.map((f, i) => (
                        <FeatureCard key={i} {...f} />
                    ))}
                </div>
            </section>

            <footer className="landing-footer">
                <p>&copy; {new Date().getFullYear()} Aetris. All rights reserved.</p>
            </footer>
        </div>
    );
}
