import { useState, useRef } from "react";
import { postsApi, uploadApi } from "../api";
import { useAuth } from "../context/AuthContext";
import { getImageUrl } from "../utils/imageUrl";
import { useImageViewer } from "../context/ImageContext";

export default function CreatePost({ onPostCreated }) {
    const { user } = useAuth();
    const { openViewer } = useImageViewer();
    const [content, setContent] = useState("");
    const [imageFile, setImageFile] = useState(null);
    const [imagePreview, setImagePreview] = useState(null);
    const [uploading, setUploading] = useState(false);
    const [error, setError] = useState("");
    const fileInputRef = useRef(null);

    const MAX_CHARS = 500;

    function handleImageSelect(e) {
        const file = e.target.files[0];
        if (!file) return;

        const allowed = ["image/jpeg", "image/png", "image/webp", "image/jpg"];
        if (!allowed.includes(file.type)) {
            setError("Only jpg, jpeg, png, and webp files are allowed.");
            return;
        }

        if (file.size > 5 * 1024 * 1024) {
            setError("File size must be under 5MB.");
            return;
        }

        setImageFile(file);
        setImagePreview(URL.createObjectURL(file));
        setError("");
    }

    function handleRemoveImage() {
        setImageFile(null);
        setImagePreview(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");

        if (!content.trim()) {
            setError("What's happening?");
            return;
        }

        setUploading(true);

        try {
            let imageUrl = "";
            if (imageFile) {
                const uploadRes = await uploadApi.uploadImage(imageFile);
                imageUrl = uploadRes.data.url;
            }

            await postsApi.create({ content: content.trim(), image: imageUrl });
            setContent("");
            handleRemoveImage();
            if (onPostCreated) onPostCreated();
        } catch (err) {
            setError(err.message || "Failed to create post.");
        } finally {
            setUploading(false);
        }
    }

    return (
        <form className="create-post" onSubmit={handleSubmit}>
            {error && <div className="form-error">{error}</div>}
            <div className="create-post-row">
                <div className="create-post-avatar">
                    {getImageUrl(user?.profileImage) ? (
                        <img src={getImageUrl(user.profileImage)} alt="" className="cpost-avatar" style={{ cursor: "pointer" }} onClick={(e) => { e.stopPropagation(); openViewer(getImageUrl(user.profileImage), e.currentTarget); }} />
                    ) : (
                        <div className="cpost-avatar-placeholder">
                            {user?.fullName?.charAt(0)?.toUpperCase()}
                        </div>
                    )}
                </div>
                <div className="create-post-input">
                    <textarea
                        placeholder="What's happening?"
                        value={content}
                        onChange={(e) => setContent(e.target.value)}
                        maxLength={MAX_CHARS}
                        rows={3}
                        disabled={uploading}
                    />
                    {imagePreview && (
                        <div className="image-preview-container">
                            <img src={imagePreview} alt="Preview" className="image-preview" />
                            <button
                                type="button"
                                className="image-preview-remove"
                                onClick={handleRemoveImage}
                                disabled={uploading}
                            >
                                &times;
                            </button>
                        </div>
                    )}
                    <div className="create-post-footer">
                        <div className="create-post-tools">
                            <button
                                type="button"
                                className="btn-image-upload"
                                onClick={() => fileInputRef.current?.click()}
                                disabled={uploading}
                                title="Upload image"
                            >
                                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
                            </button>
                            <input
                                ref={fileInputRef}
                                type="file"
                                accept=".jpg,.jpeg,.png,.webp"
                                onChange={handleImageSelect}
                                style={{ display: "none" }}
                            />
                            <span className={`char-count ${content.length > MAX_CHARS * 0.9 ? "char-warn" : ""}`}>
                                {content.length}/{MAX_CHARS}
                            </span>
                        </div>
                        <button
                            type="submit"
                            className="btn-post"
                            disabled={uploading || !content.trim()}
                        >
                            {uploading ? (
                                <span className="btn-post-loading">
                                    <span className="btn-spinner-sm" />
                                    Posting
                                </span>
                            ) : (
                                "Post"
                            )}
                        </button>
                    </div>
                </div>
            </div>
        </form>
    );
}
