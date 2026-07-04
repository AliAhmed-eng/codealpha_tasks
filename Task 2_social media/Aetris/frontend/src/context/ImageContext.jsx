import { Suspense, lazy, createContext, useContext, useState, useCallback } from "react";

const ImageContext = createContext(null);

const ImageViewer = lazy(() => import("../components/ImageViewer"));

export function ImageProvider({ children }) {
    const [viewer, setViewer] = useState({ src: null, rect: null, isOpen: false });

    const openViewer = useCallback((src, element) => {
        const rect = element.getBoundingClientRect();
        setViewer({ src, rect, isOpen: true });
    }, []);

    const closeViewer = useCallback(() => {
        setViewer({ src: null, rect: null, isOpen: false });
    }, []);

    return (
        <ImageContext.Provider value={{ openViewer, closeViewer }}>
            {children}
            <Suspense fallback={null}>
                <ImageViewer
                    src={viewer.src}
                    originRect={viewer.rect}
                    isOpen={viewer.isOpen}
                    onClose={closeViewer}
                />
            </Suspense>
        </ImageContext.Provider>
    );
}

export function useImageViewer() {
    const ctx = useContext(ImageContext);
    if (!ctx) throw new Error("useImageViewer must be used within ImageProvider");
    return ctx;
}
