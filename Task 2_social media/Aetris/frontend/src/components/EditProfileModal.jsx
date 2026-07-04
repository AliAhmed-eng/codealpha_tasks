import { useState, useRef, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { uploadApi } from "../api";
import { getImageUrl } from "../utils/imageUrl";
import { TIMEZONES } from "../utils/timezones";

export default function EditProfileModal({ user, onClose, onUpdated }) {
    const { updateProfile } = useAuth();

    const [fullName, setFullName] = useState(user?.fullName || "");
    const [username, setUsername] = useState(user?.username || "");
    const [bio, setBio] = useState(user?.bio || "");
    const [location, setLocation] = useState(user?.location || "");
    const [website, setWebsite] = useState(user?.website || "");
    const [timezone, setTimezone] = useState(user?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC");

    const [profileFile, setProfileFile] = useState(null);
    const [profilePreview, setProfilePreview] = useState(null);
    const [coverFile, setCoverFile] = useState(null);
    const [coverPreview, setCoverPreview] = useState(null);

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");
    const [success, setSuccess] = useState("");

    const profileInputRef = useRef(null);
    const coverInputRef = useRef(null);
    const bodyRef = useRef(null);

    const hasChanges = !!(
        profileFile ||
        coverFile ||
        fullName !== (user?.fullName || "") ||
        username !== (user?.username || "") ||
        bio !== (user?.bio || "") ||
        location !== (user?.location || "") ||
        website !== (user?.website || "") ||
        timezone !== (user?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC")
    );

    useEffect(() => {
        const prev = document.body.style.overflow;
        document.body.style.overflow = "hidden";
        return () => {
            document.body.style.overflow = prev;
        };
    }, []);

    useEffect(() => {
        const body = bodyRef.current;
        if (!body) return;
        function handleFocusIn(e) {
            const field = e.target.closest(".edit-field");
            if (field) {
                setTimeout(() => {
                    e.target.scrollIntoView({ block: "center", behavior: "smooth" });
                }, 80);
            }
        }
        body.addEventListener("focusin", handleFocusIn);
        return () => body.removeEventListener("focusin", handleFocusIn);
    }, []);

    function handleProfileSelect(e) {
        const file = e.target.files[0];
        if (!file) return;
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
            setError("Only jpg, jpeg, png, and webp files are allowed.");
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            setError("File size must be under 5MB.");
            return;
        }
        setProfileFile(file);
        setProfilePreview(URL.createObjectURL(file));
        setError("");
    }

    function handleCoverSelect(e) {
        const file = e.target.files[0];
        if (!file) return;
        if (!["image/jpeg", "image/png", "image/webp"].includes(file.type)) {
            setError("Only jpg, jpeg, png, and webp files are allowed.");
            return;
        }
        if (file.size > 5 * 1024 * 1024) {
            setError("File size must be under 5MB.");
            return;
        }
        setCoverFile(file);
        setCoverPreview(URL.createObjectURL(file));
        setError("");
    }

    function removeProfileImage() {
        setProfileFile(null);
        setProfilePreview(null);
        if (profileInputRef.current) profileInputRef.current.value = "";
    }

    function removeCoverImage() {
        setCoverFile(null);
        setCoverPreview(null);
        if (coverInputRef.current) coverInputRef.current.value = "";
    }

    async function handleSubmit(e) {
        e.preventDefault();
        setError("");
        setSuccess("");

        if (!fullName.trim()) {
            setError("Full name is required.");
            return;
        }

        if (username.trim().length < 3) {
            setError("Username must be at least 3 characters.");
            return;
        }

        setLoading(true);

        try {
            let profileImage = user?.profileImage || "";
            let coverImage = user?.coverImage || "";

            if (profileFile) {
                const res = await uploadApi.uploadImage(profileFile);
                profileImage = res.data.url;
            }

            if (coverFile) {
                const res = await uploadApi.uploadImage(coverFile);
                coverImage = res.data.url;
            }

            await updateProfile({
                fullName: fullName.trim(),
                username: username.trim(),
                bio,
                location,
                website,
                timezone,
                profileImage,
                coverImage
            });

            setSuccess("Profile updated successfully!");
            if (onUpdated) onUpdated();

            setTimeout(() => {
                onClose();
            }, 1200);
        } catch (err) {
            setError(err.data?.message || err.message || "Failed to update profile.");
        } finally {
            setLoading(false);
        }
    }

    return (
        <div className="modal-overlay" onClick={onClose}>
            <div
                className="modal-content edit-profile-modal"
                onClick={(e) => e.stopPropagation()}
                role="dialog"
                aria-modal="true"
                aria-label="Edit Profile"
            >
                <div className="modal-header">
                    <h3>Edit Profile</h3>
                    <button className="modal-close" onClick={onClose} aria-label="Close">&times;</button>
                </div>

                <form className="edit-profile-form" onSubmit={handleSubmit} noValidate>
                    <div className="edit-profile-body" ref={bodyRef}>
                        {error && <div className="form-error" role="alert">{error}</div>}
                        {success && <div className="success-message" role="status">{success}</div>}

                        <div className="edit-cover-section">
                            <div className="edit-cover-preview">
                                {coverPreview ? (
                                    <img src={coverPreview} alt="" className="edit-cover-img" />
                                ) : getImageUrl(user?.coverImage) ? (
                                    <img src={getImageUrl(user.coverImage)} alt="" className="edit-cover-img" />
                                ) : (
                                    <div className="edit-cover-gradient" />
                                )}
                            </div>
                            <button type="button" className="edit-cover-btn" onClick={(e) => { e.stopPropagation(); coverInputRef.current?.click(); }}>
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect width="18" height="18" x="3" y="3" rx="2" ry="2"/><circle cx="9" cy="9" r="2"/><path d="m21 15-3.086-3.086a2 2 0 0 0-2.828 0L6 21"/></svg>
                                Cover
                            </button>
                            {coverPreview && (
                                <button type="button" className="edit-image-remove-btn" onClick={removeCoverImage} aria-label="Remove cover image" title="Remove cover image">
                                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                                </button>
                            )}
                            <input ref={coverInputRef} type="file" accept="image/*" onChange={handleCoverSelect} style={{ display: "none" }} />
                        </div>

                        <div className="edit-avatar-section">
                            <div className="edit-avatar-wrapper">
                                <div className="edit-avatar-preview">
                                    {profilePreview ? (
                                        <img src={profilePreview} alt="" className="edit-avatar-img" />
                                    ) : getImageUrl(user?.profileImage) ? (
                                        <img src={getImageUrl(user.profileImage)} alt="" className="edit-avatar-img" />
                                    ) : (
                                        <div className="edit-avatar-placeholder">
                                            {user?.fullName?.charAt(0)?.toUpperCase()}
                                        </div>
                                    )}
                                </div>
                                <button type="button" className="edit-avatar-btn" onClick={() => profileInputRef.current?.click()} aria-label="Change profile image">
                                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M17 3a2.85 2.83 0 1 1 4 4L7.5 20.5 2 22l1.5-5.5Z"/></svg>
                                </button>
                                {profilePreview && (
                                    <button type="button" className="edit-avatar-remove-btn" onClick={removeProfileImage} aria-label="Remove profile image" title="Remove profile image">
                                        <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M18 6 6 18"/><path d="m6 6 12 12"/></svg>
                                    </button>
                                )}
                                <input ref={profileInputRef} type="file" accept="image/*" onChange={handleProfileSelect} style={{ display: "none" }} />
                            </div>
                        </div>

                        <div className="edit-form-fields">
                            <label className="edit-field">
                                <span className="edit-field-label">Full Name</span>
                                <input type="text" value={fullName} onChange={(e) => setFullName(e.target.value)} disabled={loading} maxLength={50} autoComplete="name" />
                            </label>
                            <label className="edit-field">
                                <span className="edit-field-label">Username</span>
                                <input type="text" value={username} onChange={(e) => setUsername(e.target.value)} disabled={loading} maxLength={30} autoComplete="username" />
                            </label>
                            <label className="edit-field">
                                <span className="edit-field-label">Bio</span>
                                <textarea rows={3} value={bio} onChange={(e) => setBio(e.target.value)} disabled={loading} maxLength={160} placeholder="Tell us about yourself" />
                            </label>
                            <label className="edit-field">
                                <span className="edit-field-label">Location</span>
                                <input type="text" value={location} onChange={(e) => setLocation(e.target.value)} disabled={loading} placeholder="Where are you based?" maxLength={50} autoComplete="country-name" />
                            </label>
                            <label className="edit-field">
                                <span className="edit-field-label">Website</span>
                                <input type="url" value={website} onChange={(e) => setWebsite(e.target.value)} disabled={loading} placeholder="https://example.com" maxLength={100} autoComplete="url" />
                            </label>
                            <label className="edit-field">
                                <span className="edit-field-label">Timezone</span>
                                <select value={timezone} onChange={(e) => setTimezone(e.target.value)} disabled={loading} className="edit-select">
                                    {TIMEZONES.map((tz) => (
                                        <option key={tz} value={tz}>{tz}</option>
                                    ))}
                                </select>
                            </label>
                        </div>
                    </div>

                    <div className="edit-form-actions">
                        <button type="button" className="btn-cancel" onClick={onClose} disabled={loading}>Cancel</button>
                        <button type="submit" className="btn-primary" disabled={loading || !hasChanges}>
                            {loading ? (
                                <span className="btn-post-loading">
                                    <span className="btn-spinner-sm" /> Saving...
                                </span>
                            ) : (
                                "Save Changes"
                            )}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
