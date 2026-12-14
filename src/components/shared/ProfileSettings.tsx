"use client";

import { useState } from "react";
import Image from "next/image";
import { Camera, Check, LockKeyhole, Save, UserRound } from "lucide-react";
import { authClient } from "@/lib/auth-client";

type Props = {
  name: string;
  username: string;
  bio: string;
  image: string | null;
  hasPassword: boolean;
};

export function ProfileSettings({ name: initialName, username: initialUsername, bio: initialBio, image: initialImage, hasPassword }: Props) {
  const [name, setName] = useState(initialName);
  const [username, setUsername] = useState(initialUsername);
  const [bio, setBio] = useState(initialBio);
  const [image, setImage] = useState(initialImage ?? "");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [showPasswordForm, setShowPasswordForm] = useState(false);
  const [changingPassword, setChangingPassword] = useState(false);
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [profileMessage, setProfileMessage] = useState("");
  const [profileError, setProfileError] = useState("");
  const [passwordMessage, setPasswordMessage] = useState("");
  const [passwordError, setPasswordError] = useState("");

  async function saveProfile(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setProfileMessage("");
    setProfileError("");
    const cleanName = name.trim();
    const cleanUsername = username.trim();
    const cleanBio = bio.trim();

    if (cleanName.length < 2 || cleanName.length > 60) {
      setProfileError("Name must be between 2 and 60 characters.");
      return;
    }
    if (!/^[a-zA-Z0-9_]{3,24}$/.test(cleanUsername)) {
      setProfileError("Username must be 3–24 characters using letters, numbers or underscores.");
      return;
    }
    if (cleanBio.length > 240) {
      setProfileError("Bio must be 240 characters or fewer.");
      return;
    }

    setSaving(true);
    try {
      const { error } = await authClient.updateUser({ name: cleanName, username: cleanUsername, bio: cleanBio });
      if (error) {
        setProfileError(error.message?.toLowerCase().includes("unique") ? "That username is already taken." : error.message ?? "Could not update your profile.");
        return;
      }
      setProfileMessage("Profile updated successfully.");
    } catch {
      setProfileError("Could not update your profile. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  async function uploadPhoto(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setProfileMessage("");
    setProfileError("");
    const allowedTypes = ["image/jpeg", "image/png", "image/webp", "image/gif"];
    if (!allowedTypes.includes(file.type)) {
      setProfileError("Choose a JPG, PNG, WebP or GIF image.");
      return;
    }

    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("photo", file);
      const response = await fetch("/api/profile/photo", { method: "POST", body: formData });
      const result = await response.json() as { image?: string; error?: string };
      if (!response.ok || !result.image) {
        throw new Error(result.error ?? "Could not upload the photo.");
      }
      setImage(result.image);
      setProfileMessage("Profile photo updated.");
    } catch (error) {
      setProfileError(error instanceof Error ? error.message : "Could not upload the photo.");
    } finally {
      setUploading(false);
    }
  }

  async function updatePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPasswordMessage("");
    setPasswordError("");
    if (newPassword.length < 8 || newPassword.length > 128) {
      setPasswordError("Password must be between 8 and 128 characters.");
      return;
    }
    if (newPassword !== confirmPassword) {
      setPasswordError("The new passwords do not match.");
      return;
    }
    if (hasPassword && !currentPassword) {
      setPasswordError("Enter your current password.");
      return;
    }

    setChangingPassword(true);
    try {
      if (hasPassword) {
        const { error } = await authClient.changePassword({
          currentPassword,
          newPassword,
          revokeOtherSessions: true,
        });
        if (error) {
          setPasswordError(error.message ?? "Could not update your password.");
          return;
        }
      } else {
        const response = await fetch("/api/profile/password", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ newPassword }),
        });
        const result = await response.json() as { error?: string };
        if (!response.ok) {
          setPasswordError(result.error ?? "Could not create your password.");
          return;
        }
      }

      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
      setShowPasswordForm(false);
      setPasswordMessage(hasPassword ? "Password changed. Other active sessions have been signed out." : "Password created successfully.");
    } catch {
      setPasswordError("Could not update your password. Please try again.");
    } finally {
      setChangingPassword(false);
    }
  }

  return (
    <div className="grid gap-6 lg:grid-cols-[minmax(0,1.2fr)_minmax(300px,0.8fr)]">
      <section className="card">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-background text-primary"><UserRound className="h-5 w-5" /></div>
          <div>
            <h2 className="text-base font-semibold text-primary">Personal information</h2>
            <p className="text-sm text-muted">Your username is shown publicly, or your full name if you have not set a username.</p>
          </div>
        </div>

        <div className="my-6 flex flex-wrap items-center gap-4">
          <div className="relative flex h-20 w-20 items-center justify-center overflow-hidden rounded-full border border-border bg-background">
            {image ? <Image src={image} alt="Profile photo" fill unoptimized sizes="80px" className="object-cover" /> : <UserRound className="h-8 w-8 text-muted" />}
          </div>
          <div className="flex flex-col items-start gap-1.5">
            <label className="btn-secondary cursor-pointer">
              <Camera className="h-4 w-4" />{uploading ? "Uploading..." : "Upload photo"}
              <input type="file" accept="image/jpeg,image/png,image/webp,image/gif" className="sr-only" disabled={uploading} onChange={uploadPhoto} />
            </label>
            <p className="text-xs text-muted">JPG, PNG, WebP or GIF</p>
          </div>
        </div>

        {profileError && <p className="form-error mb-4">{profileError}</p>}
        {profileMessage && <p className="mb-4 flex items-center gap-2 text-sm text-success"><Check className="h-4 w-4" />{profileMessage}</p>}

        <form onSubmit={saveProfile} className="flex flex-col gap-4">
          <label className="form-group">
            <span className="form-label">Full name</span>
            <input className="form-input" value={name} onChange={(event) => setName(event.target.value)} maxLength={60} required />
          </label>
          <label className="form-group">
            <span className="form-label">Username</span>
            <input className="form-input" value={username} onChange={(event) => setUsername(event.target.value)} minLength={3} maxLength={24} pattern="[a-zA-Z0-9_]+" required />
            <span className="text-xs text-muted">3–24 letters, numbers or underscores. Must be unique.</span>
          </label>
          <label className="form-group">
            <span className="form-label">Bio</span>
            <textarea className="form-textarea" value={bio} onChange={(event) => setBio(event.target.value)} maxLength={240} rows={4} placeholder="Tell the CSCC community a little about yourself..." />
            <span className="text-right text-xs text-muted">{bio.length}/240</span>
          </label>
          <div><button type="submit" disabled={saving || uploading} className="btn-primary"><Save className="h-4 w-4" />{saving ? "Saving..." : "Save changes"}</button></div>
        </form>
      </section>

      <section className="card h-fit">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-background text-primary"><LockKeyhole className="h-5 w-5" /></div>
          <div>
            <h2 className="text-base font-semibold text-primary">Password & security</h2>
            <p className="text-sm text-muted">Keep your account secure.</p>
          </div>
        </div>
        <p className="mt-4 text-sm text-muted">{hasPassword ? "Update your account password and sign out other active sessions." : "Create a password so you can also sign in with your email."}</p>
        {passwordError && <p className="form-error mt-4">{passwordError}</p>}
        {passwordMessage && <p className="mt-4 flex items-center gap-2 text-sm text-success"><Check className="h-4 w-4" />{passwordMessage}</p>}
        <button type="button" onClick={() => { setShowPasswordForm((shown) => !shown); setPasswordError(""); }} className="btn-secondary mt-5 w-full">
          <LockKeyhole className="h-4 w-4" />{showPasswordForm ? "Cancel" : hasPassword ? "Change password" : "Create password"}
        </button>
        {showPasswordForm && (
          <form onSubmit={updatePassword} className="mt-5 flex flex-col gap-4">
            {hasPassword && (
              <label className="form-group">
                <span className="form-label">Current password</span>
                <input type="password" autoComplete="current-password" className="form-input" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} required />
              </label>
            )}
            <label className="form-group">
              <span className="form-label">New password</span>
              <input type="password" autoComplete="new-password" className="form-input" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} minLength={8} maxLength={128} required />
            </label>
            <label className="form-group">
              <span className="form-label">Confirm new password</span>
              <input type="password" autoComplete="new-password" className="form-input" value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} minLength={8} maxLength={128} required />
            </label>
            <button type="submit" disabled={changingPassword} className="btn-primary w-full">{changingPassword ? "Updating..." : "Save password"}</button>
          </form>
        )}
      </section>
    </div>
  );
}
