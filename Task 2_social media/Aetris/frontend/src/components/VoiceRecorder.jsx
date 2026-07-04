import { useState, useRef, useCallback, useEffect } from "react";
import { uploadApi } from "../api";

export default function VoiceRecorder({ onSend, disabled, onStateChange }) {
    const [state, setState] = useState("idle");
    const [timer, setTimer] = useState(0);
    const [errorMsg, setErrorMsg] = useState("");
    const mediaRecorderRef = useRef(null);
    const chunksRef = useRef([]);
    const timerIntervalRef = useRef(null);
    const streamRef = useRef(null);

    const cleanup = useCallback(() => {
        if (timerIntervalRef.current) {
            clearInterval(timerIntervalRef.current);
            timerIntervalRef.current = null;
        }
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((t) => t.stop());
            streamRef.current = null;
        }
        mediaRecorderRef.current = null;
        chunksRef.current = [];
        setTimer(0);
    }, []);

    const startRecording = useCallback(async () => {
        setState("requesting");
        setErrorMsg("");
        try {
            const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
            streamRef.current = stream;

            const mimeType = MediaRecorder.isTypeSupported("audio/webm;codecs=opus")
                ? "audio/webm;codecs=opus"
                : MediaRecorder.isTypeSupported("audio/webm")
                    ? "audio/webm"
                    : "audio/mp4";

            const recorder = new MediaRecorder(stream, { mimeType });
            mediaRecorderRef.current = recorder;
            chunksRef.current = [];

            recorder.ondataavailable = (e) => {
                if (e.data.size > 0) chunksRef.current.push(e.data);
            };

            recorder.start();

            setState("recording");
            const startTime = Date.now();
            timerIntervalRef.current = setInterval(() => {
                setTimer(Math.floor((Date.now() - startTime) / 1000));
            }, 200);
        } catch (err) {
            setErrorMsg(
                err.name === "NotAllowedError" || err.name === "PermissionDeniedError"
                    ? "Microphone access denied."
                    : "Could not start recording."
            );
            setState("error");
        }
    }, []);

    const stopRecording = useCallback(() => {
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
            mediaRecorderRef.current.stop();
        }
        if (timerIntervalRef.current) {
            clearInterval(timerIntervalRef.current);
            timerIntervalRef.current = null;
        }
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((t) => t.stop());
            streamRef.current = null;
        }
    }, []);

    const sendRecording = useCallback(async () => {
        setState("uploading");

        // Stop the recorder to flush final audio data into chunksRef
        if (mediaRecorderRef.current && mediaRecorderRef.current.state !== "inactive") {
            await new Promise((resolve) => {
                mediaRecorderRef.current.addEventListener("stop", resolve, { once: true });
                mediaRecorderRef.current.stop();
            });
        }

        // Release mic and clear timer
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((t) => t.stop());
            streamRef.current = null;
        }
        if (timerIntervalRef.current) {
            clearInterval(timerIntervalRef.current);
            timerIntervalRef.current = null;
        }
        setTimer(0);

        if (chunksRef.current.length === 0) {
            setErrorMsg("No audio recorded. Try again.");
            setState("error");
            return;
        }

        try {
            const blob = new Blob(chunksRef.current, {
                type: mediaRecorderRef.current?.mimeType || "audio/webm"
            });
            const file = new File([blob], "voice-message.webm", { type: blob.type });
            console.log("[voice] uploading file:", file.name, "size:", file.size, "type:", file.type);
            const res = await uploadApi.uploadVoice(file);
            console.log("[voice] upload success:", res);
            chunksRef.current = [];
            mediaRecorderRef.current = null;
            onSend(res.data.url);
            setState("idle");
        } catch (err) {
            console.error("[voice] upload failed:", err);
            console.error("[voice] error status:", err.status, "data:", err.data);
            setErrorMsg(err.message || "Upload failed. Try again.");
            setState("error");
        }
    }, [onSend]);

    const cancelRecording = useCallback(() => {
        stopRecording();
        cleanup();
        setState("idle");
    }, [stopRecording, cleanup]);

    const dismissError = useCallback(() => {
        if (streamRef.current) {
            streamRef.current.getTracks().forEach((t) => t.stop());
            streamRef.current = null;
        }
        mediaRecorderRef.current = null;
        chunksRef.current = [];
        setTimer(0);
        setState("idle");
        setErrorMsg("");
    }, []);

    useEffect(() => {
        if (onStateChange) onStateChange(state);
    }, [state, onStateChange]);

    useEffect(() => {
        return () => {
            if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
            if (streamRef.current) streamRef.current.getTracks().forEach((t) => t.stop());
        };
    }, []);

    if (state === "idle") {
        return (
            <button
                type="button"
                className="voice-recorder-btn"
                onClick={startRecording}
                disabled={disabled}
                aria-label="Record voice message"
                title="Voice message"
            >
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="M12 2a3 3 0 0 0-3 3v7a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3Z" />
                    <path d="M19 10v2a7 7 0 0 1-14 0v-2" />
                    <line x1="12" y1="19" x2="12" y2="22" />
                </svg>
            </button>
        );
    }

    if (state === "recording") {
        const minutes = Math.floor(timer / 60);
        const seconds = timer % 60;
        const formatted = `${String(minutes).padStart(2, "0")}:${String(seconds).padStart(2, "0")}`;
        return (
            <div className="voice-recorder-active">
                <button type="button" className="voice-cancel-btn" onClick={cancelRecording} aria-label="Cancel recording">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="18" y1="6" x2="6" y2="18" /><line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                </button>
                <div className="voice-recorder-wave">
                    <span /><span /><span /><span /><span />
                </div>
                <span className="voice-recorder-timer">{formatted}</span>
                <button type="button" className="voice-send-btn" onClick={sendRecording} aria-label="Send voice message" title="Send">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                        <line x1="22" y1="2" x2="11" y2="13" /><polygon points="22 2 15 22 11 13 2 9 22 2" />
                    </svg>
                </button>
            </div>
        );
    }

    if (state === "uploading") {
        return (
            <div className="voice-recorder-active">
                <div className="spinner-sm" />
                <span className="voice-recorder-timer">Sending...</span>
            </div>
        );
    }

    if (state === "error") {
        return (
            <div className="voice-recorder-error">
                <span className="voice-error-msg">{errorMsg}</span>
                <button type="button" className="voice-dismiss-btn" onClick={dismissError}>Dismiss</button>
            </div>
        );
    }

    return null;
}
