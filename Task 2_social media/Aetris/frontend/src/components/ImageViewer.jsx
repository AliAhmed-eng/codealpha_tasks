import { useState, useEffect, useRef, useCallback } from "react";

export default function ImageViewer({ src, originRect, isOpen, onClose }) {
    const [phase, setPhase] = useState("closed");
    const [scale, setScale] = useState(1);
    const [pan, setPan] = useState({ x: 0, y: 0 });
    const [imageMeta, setImageMeta] = useState(null);
    const [imageLoaded, setImageLoaded] = useState(false);
    const [isDragging, setIsDragging] = useState(false);

    const dragRef = useRef({ startX: 0, startY: 0, panStartX: 0, panStartY: 0 });
    const closeTimerRef = useRef(null);
    const metaRef = useRef(null);
    const isClosingRef = useRef(false);
    const lastTapRef = useRef(0);
    const lastDistRef = useRef(0);

    useEffect(() => { metaRef.current = imageMeta; }, [imageMeta]);

    useEffect(() => {
        if (!isOpen) return;

        isClosingRef.current = false;
        setPhase("opening");
        setScale(1);
        setPan({ x: 0, y: 0 });
        setImageLoaded(false);
        setImageMeta(null);
        metaRef.current = null;

        const img = new Image();
        img.onload = () => {
            const natW = img.naturalWidth;
            const natH = img.naturalHeight;
            const vw = window.innerWidth;
            const vh = window.innerHeight;
            const pad = 0.9;
            const fit = Math.min((vw * pad) / natW, (vh * pad) / natH, 1);
            const dispW = natW * fit;
            const dispH = natH * fit;
            const ecx = originRect.left + originRect.width / 2;
            const ecy = originRect.top + originRect.height / 2;
            const vcx = vw / 2;
            const vcy = vh / 2;
            const s = originRect.width / dispW;

            const meta = { dispW, dispH, sx: ecx - vcx, sy: ecy - vcy, ss: s };
            setImageMeta(meta);
            metaRef.current = meta;
            setImageLoaded(true);

            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    if (!isClosingRef.current) setPhase("open");
                });
            });
        };
        img.onerror = () => {
            const meta = { dispW: 400, dispH: 400, sx: 0, sy: 0, ss: 1 };
            setImageMeta(meta);
            metaRef.current = meta;
            setImageLoaded(true);
            requestAnimationFrame(() => {
                requestAnimationFrame(() => {
                    if (!isClosingRef.current) setPhase("open");
                });
            });
        };
        img.src = src;

        return () => {
            img.onload = null;
            img.onerror = null;
        };
    }, [isOpen, src, originRect]);

    const triggerClose = useCallback(() => {
        if (isClosingRef.current) return;
        isClosingRef.current = true;

        if (closeTimerRef.current) clearTimeout(closeTimerRef.current);

        setPhase("closing");

        closeTimerRef.current = setTimeout(() => {
            document.body.style.overflow = "";
            onClose();
            setPhase("closed");
            closeTimerRef.current = null;
            isClosingRef.current = false;
        }, 250);
    }, [onClose]);

    useEffect(() => {
        return () => {
            if (closeTimerRef.current) clearTimeout(closeTimerRef.current);
            document.body.style.overflow = "";
        };
    }, []);

    useEffect(() => {
        if (!isOpen) return;
        const handler = (e) => { if (e.key === "Escape") triggerClose(); };
        window.addEventListener("keydown", handler);
        return () => window.removeEventListener("keydown", handler);
    }, [isOpen, triggerClose]);

    useEffect(() => {
        if (isOpen) {
            const prev = document.body.style.overflow;
            document.body.style.overflow = "hidden";
            return () => {
                if (document.body.style.overflow === "hidden") {
                    document.body.style.overflow = prev || "";
                }
            };
        }
    }, [isOpen]);

    const handleWheel = useCallback((e) => {
        e.preventDefault();
        const delta = e.deltaY > 0 ? -0.15 : 0.15;
        setScale((s) => Math.max(0.5, Math.min(6, s + delta)));
    }, []);

    const handleDoubleClick = useCallback((e) => {
        e.preventDefault();
        if (scale > 1.5) {
            setScale(1);
            setPan({ x: 0, y: 0 });
        } else {
            setScale(3);
        }
    }, [scale]);

    const handlePointerDown = useCallback((e) => {
        if (!e.target.closest(".iv-image-wrap")) return;
        if (scale <= 1) return;
        setIsDragging(true);
        dragRef.current = {
            startX: e.clientX,
            startY: e.clientY,
            panStartX: pan.x,
            panStartY: pan.y,
        };
        e.preventDefault();
    }, [scale, pan]);

    const handlePointerMove = useCallback((e) => {
        if (!isDragging) return;
        const dx = e.clientX - dragRef.current.startX;
        const dy = e.clientY - dragRef.current.startY;
        setPan({ x: dragRef.current.panStartX + dx, y: dragRef.current.panStartY + dy });
    }, [isDragging]);

    const handlePointerUp = useCallback(() => {
        setIsDragging(false);
    }, []);

    const handleReset = useCallback((e) => {
        e.stopPropagation();
        setScale(1);
        setPan({ x: 0, y: 0 });
    }, []);

    const handleBackdropClick = useCallback((e) => {
        if (e.target === e.currentTarget) triggerClose();
    }, [triggerClose]);

    if (!isOpen && phase === "closed") return null;

    let transform, transition, wrapperOpacity, backdropOpacity;

    if (phase === "opening" && imageMeta) {
        transform = `translate(${imageMeta.sx}px, ${imageMeta.sy}px) scale(${imageMeta.ss})`;
        transition = "none";
        wrapperOpacity = 1;
        backdropOpacity = 0;
    } else if (phase === "closing") {
        const m = metaRef.current;
        if (m) {
            transform = `translate(${m.sx}px, ${m.sy}px) scale(${m.ss})`;
        } else {
            transform = "scale(0.95)";
        }
        transition = "transform 0.25s cubic-bezier(0.4, 0, 0.2, 1)";
        wrapperOpacity = 0;
        backdropOpacity = 0;
    } else if (phase === "open") {
        transform = `translate(${pan.x}px, ${pan.y}px) scale(${scale})`;
        transition = isDragging ? "none" : "transform 0.1s ease-out";
        wrapperOpacity = 1;
        backdropOpacity = 1;
    } else {
        transform = "scale(0.95)";
        transition = "none";
        wrapperOpacity = 0;
        backdropOpacity = 0;
    }

    const showReset = scale !== 1 || pan.x !== 0 || pan.y !== 0;

    return (
        <div
            className="iv-backdrop"
            style={{ opacity: backdropOpacity }}
            onClick={handleBackdropClick}
            onWheel={handleWheel}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerLeave={handlePointerUp}
            onDoubleClick={scale > 1 ? handleDoubleClick : undefined}
        >
            <div
                className="iv-image-wrap"
                style={{
                    width: imageMeta ? imageMeta.dispW : "auto",
                    height: imageMeta ? imageMeta.dispH : "auto",
                    transform,
                    transition,
                    opacity: wrapperOpacity,
                }}
            >
                {!imageLoaded && (
                    <div className="iv-spinner">
                        <div className="spinner" />
                    </div>
                )}
                <img
                    src={src}
                    alt=""
                    className="iv-image"
                    draggable={false}
                    onDoubleClick={scale <= 1 ? handleDoubleClick : undefined}
                    style={{ opacity: imageLoaded ? 1 : 0 }}
                />
            </div>

            <button className="iv-btn iv-close" onClick={(e) => { e.stopPropagation(); triggerClose(); }} aria-label="Close">
                <svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>

            {showReset && (
                <button className="iv-btn iv-reset" onClick={handleReset} aria-label="Reset zoom">
                    <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/><line x1="8" y1="11" x2="14" y2="11"/></svg>
                </button>
            )}

            <a className="iv-btn iv-download" href={src} download target="_blank" rel="noopener noreferrer" title="Download" onClick={(e) => e.stopPropagation()}>
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
            </a>
        </div>
    );
}
