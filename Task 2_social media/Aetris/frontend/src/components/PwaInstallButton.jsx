import { useCallback, useEffect, useState } from "react";

export default function PwaInstallButton({ className = "" }) {
    const [deferredPrompt, setDeferredPrompt] = useState(null);
    const [isInstalled, setIsInstalled] = useState(false);
    const [toastVisible, setToastVisible] = useState(false);

    useEffect(() => {
        const isStandalone = window.matchMedia?.("(display-mode: standalone)")?.matches || window.navigator.standalone;
        if (isStandalone) {
            setIsInstalled(true);
        }

        function handleBeforeInstallPrompt(event) {
            event.preventDefault();
            setDeferredPrompt(event);
        }

        function handleAppInstalled() {
            setDeferredPrompt(null);
            setIsInstalled(true);
            setToastVisible(true);
            window.setTimeout(() => setToastVisible(false), 2500);
        }

        window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
        window.addEventListener("appinstalled", handleAppInstalled);

        return () => {
            window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
            window.removeEventListener("appinstalled", handleAppInstalled);
        };
    }, []);

    const handleInstall = useCallback(async () => {
        if (!deferredPrompt) return;

        deferredPrompt.prompt();
        try {
            await deferredPrompt.userChoice;
        } finally {
            setDeferredPrompt(null);
        }
    }, [deferredPrompt]);

    if (isInstalled || !deferredPrompt) {
        return null;
    }

    return (
        <>
            <button
                type="button"
                className={className}
                onClick={handleInstall}
                style={{ display: "inline-flex", alignItems: "center", gap: 6 }}
            >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M12 3v10" />
                    <path d="m8 9 4 4 4-4" />
                    <path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4" />
                </svg>
                Install App
            </button>
            {toastVisible && (
                <div className="post-toast" role="status" aria-live="polite">
                    App installed successfully.
                </div>
            )}
        </>
    );
}
