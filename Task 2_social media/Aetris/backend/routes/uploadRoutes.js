const express = require("express");
const router = express.Router();
const multer = require("multer");
const path = require("path");
const { authenticate } = require("../middleware/auth");

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, path.join(__dirname, "..", "uploads"));
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        const ext = path.extname(file.originalname).toLowerCase();
        cb(null, uniqueSuffix + ext);
    }
});

const fileFilter = (req, file, cb) => {
    const allowed = [".jpg", ".jpeg", ".png", ".webp"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext)) {
        cb(null, true);
    } else {
        cb(new Error("Only jpg, jpeg, png, and webp files are allowed."), false);
    }
};

const upload = multer({
    storage,
    fileFilter,
    limits: { fileSize: 5 * 1024 * 1024 }
});

router.post("/", authenticate, (req, res) => {
    upload.single("image")(req, res, (err) => {
        if (err) {
            if (err instanceof multer.MulterError) {
                if (err.code === "LIMIT_FILE_SIZE") {
                    return res.status(400).json({
                        success: false,
                        message: "File size must be under 5MB.",
                        error: { code: "VALIDATION_ERROR" }
                    });
                }
                return res.status(400).json({
                    success: false,
                    message: err.message,
                    error: { code: "VALIDATION_ERROR" }
                });
            }
            return res.status(400).json({
                success: false,
                message: err.message,
                error: { code: "VALIDATION_ERROR" }
            });
        }

        if (!req.file) {
            return res.status(400).json({
                success: false,
                message: "No file uploaded.",
                error: { code: "VALIDATION_ERROR" }
            });
        }

        const url = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
        res.json({
            success: true,
            message: "File uploaded successfully.",
            data: { url }
        });
    });
});

const voiceDir = path.join(__dirname, "..", "uploads", "voice");
const voiceStorage = multer.diskStorage({
    destination: voiceDir,
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + "-" + Math.round(Math.random() * 1e9);
        cb(null, "voice-" + uniqueSuffix + ".webm");
    }
});

const voiceFileFilter = (req, file, cb) => {
    const allowed = [".webm", ".ogg", ".mp3", ".wav"];
    const ext = path.extname(file.originalname).toLowerCase();
    if (allowed.includes(ext) || file.mimetype.startsWith("audio/")) {
        cb(null, true);
    } else {
        cb(new Error("Only audio files are allowed."), false);
    }
};

const voiceUpload = multer({
    storage: voiceStorage,
    fileFilter: voiceFileFilter,
    limits: { fileSize: 25 * 1024 * 1024 }
});

router.post("/voice", authenticate, (req, res) => {
    console.log("[voice] POST /api/upload/voice — request received");

    voiceUpload.single("voice")(req, res, (err) => {
        if (err) {
            console.error("[voice] multer error:", err.message, err.code || "");
            if (err instanceof multer.MulterError) {
                if (err.code === "LIMIT_FILE_SIZE") {
                    return res.status(400).json({
                        success: false,
                        message: "Voice message must be under 25MB.",
                        error: { code: "VALIDATION_ERROR" }
                    });
                }
                return res.status(400).json({
                    success: false,
                    message: err.message,
                    error: { code: "VALIDATION_ERROR" }
                });
            }
            return res.status(400).json({
                success: false,
                message: err.message,
                error: { code: "VALIDATION_ERROR" }
            });
        }

        if (!req.file) {
            console.error("[voice] no file in request");
            return res.status(400).json({
                success: false,
                message: "No voice recording uploaded.",
                error: { code: "VALIDATION_ERROR" }
            });
        }

        console.log("[voice] file received:", req.file.filename, "size:", req.file.size, "mime:", req.file.mimetype);
        console.log("[voice] saved at:", req.file.path);

        const url = `${req.protocol}://${req.get("host")}/uploads/voice/${req.file.filename}`;
        console.log("[voice] response URL:", url);

        res.json({
            success: true,
            message: "Voice message uploaded successfully.",
            data: { url }
        });
    });
});

module.exports = router;
