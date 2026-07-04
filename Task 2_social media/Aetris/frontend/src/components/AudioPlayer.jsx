import { useState, useRef, useCallback, useEffect } from "react";

export default function AudioPlayer({ src, isMine }) {
    const audioRef = useRef(null);
    const [playing, setPlaying] = useState(false);
    const [currentTime, setCurrentTime] = useState(0);
    const [duration, setDuration] = useState(0);
    const [speed, setSpeed] = useState(1);
    const [loaded, setLoaded] = useState(false);
    const animationRef = useRef(null);

    const formatTime = (s) => {
        if (!isFinite(s) || s < 0) return "00:00";
        const m = Math.floor(s / 60);
        const sec = Math.floor(s % 60);
        return `${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}`;
    };

    const updateProgress = useCallback(() => {
        if (audioRef.current) {
            setCurrentTime(audioRef.current.currentTime);
            animationRef.current = requestAnimationFrame(updateProgress);
        }
    }, []);

    const togglePlay = useCallback(() => {
        if (!audioRef.current) return;
        if (playing) {
            audioRef.current.pause();
            cancelAnimationFrame(animationRef.current);
        } else {
            audioRef.current.play();
            animationRef.current = requestAnimationFrame(updateProgress);
        }
        setPlaying(!playing);
    }, [playing, updateProgress]);

    const handleSeek = useCallback(
        (e) => {
            if (!loaded) return;
            const rect = e.currentTarget.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const pct = Math.max(0, Math.min(1, x / rect.width));
            if (audioRef.current) {
                audioRef.current.currentTime = pct * duration;
                setCurrentTime(audioRef.current.currentTime);
            }
        },
        [loaded, duration]
    );

    const handleSpeedChange = useCallback((e) => {
        const v = parseFloat(e.target.value);
        setSpeed(v);
        if (audioRef.current) audioRef.current.playbackRate = v;
    }, []);

    const handleLoaded = useCallback(() => {
        if (audioRef.current) {
            setDuration(audioRef.current.duration);
            setLoaded(true);
        }
    }, []);

    const handleEnded = useCallback(() => {
        setPlaying(false);
        setCurrentTime(0);
        cancelAnimationFrame(animationRef.current);
    }, []);

    useEffect(() => {
        return () => {
            if (animationRef.current) cancelAnimationFrame(animationRef.current);
        };
    }, []);

    const progress = duration > 0 ? (currentTime / duration) * 100 : 0;

    return (
        <div className={`audio-player ${isMine ? "audio-player-mine" : ""}`}>
            <audio
                ref={audioRef}
                src={src}
                preload="metadata"
                onLoadedMetadata={handleLoaded}
                onEnded={handleEnded}
            />
            <button type="button" className="audio-play-btn" onClick={togglePlay} aria-label={playing ? "Pause" : "Play"}>
                {playing ? (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <rect x="6" y="4" width="4" height="16" /><rect x="14" y="4" width="4" height="16" />
                    </svg>
                ) : (
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor">
                        <polygon points="5 3 19 12 5 21 5 3" />
                    </svg>
                )}
            </button>
            <div className="audio-progress-bar" role="slider" aria-label="Seek" aria-valuenow={Math.round(currentTime)} aria-valuemax={Math.round(duration)} onClick={handleSeek}>
                <div className="audio-progress-fill" style={{ width: `${progress}%` }} />
                <div className="audio-progress-thumb" style={{ left: `${progress}%` }} />
            </div>
            <span className="audio-time">{loaded ? `${formatTime(currentTime)} / ${formatTime(duration)}` : "—:— / —:—"}</span>
            <select className="audio-speed-select" value={speed} onChange={handleSpeedChange} aria-label="Playback speed">
                <option value={0.5}>0.5×</option>
                <option value={1}>1×</option>
                <option value={1.5}>1.5×</option>
                <option value={2}>2×</option>
            </select>
        </div>
    );
}
