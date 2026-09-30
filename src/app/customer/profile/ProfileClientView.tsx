"use client";

import { useState } from "react";
import ErrorAlert from "@/components/ErrorAlert";
import { cleanErrorMessage } from "@/lib/error-formatter";
import ImageUpload from "@/components/ImageUpload";
import { useAuth } from "@/contexts/AuthContext";

export default function ProfileClientView({ initialUser }: { initialUser: any }) {
  const { refreshUser } = useAuth();
  const [profileImage, setProfileImage] = useState<string | null>(initialUser.ProfileImage || null);
  const [phone, setPhone] = useState(initialUser.Phone || "");
  const [address, setAddress] = useState(initialUser.Address || "");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ text: string, type: "success" | "error" } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setMessage(null);

    try {
      const res = await fetch("/api/user/profile", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, address, profileImage })
      });

      setLoading(false);
      if (res.ok) {
        setMessage({ text: "Profile updated successfully!", type: "success" });
        await refreshUser();
      } else {
        const data = await res.json();
        setMessage({ text: cleanErrorMessage(data.error || "Failed to update profile"), type: "error" });
      }
    } catch (err: any) {
      setLoading(false);
      setMessage({ text: cleanErrorMessage(err.message || "Failed to update profile"), type: "error" });
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {message && message.type === "error" && (
        <ErrorAlert error={message.text} />
      )}
      {message && message.type === "success" && (
        <div className="p-4 rounded-[12px] font-bold bg-green-50 text-green-800 break-words min-w-0 max-w-full [overflow-wrap:anywhere] [word-break:break-word]">
          {message.text}
        </div>
      )}

      {/* Profile Photo Upload */}
      <div className="p-4 bg-primary-light/30 rounded-[12px] border border-border-color/60">
        <ImageUpload
          value={profileImage}
          onChange={(url) => setProfileImage(url)}
          folder="profiles"
          aspectRatio="avatar"
          label="Profile Picture"
          helperText="Upload a square photo for your avatar (JPEG, PNG, WebP up to 5MB)"
        />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-semibold text-primary-dark mb-2">First Name</label>
          <input type="text" value={initialUser.FirstName} disabled className="w-full p-3 bg-gray-50 border border-gray-200 rounded-[8px] text-gray-500 cursor-not-allowed" />
        </div>
        <div>
          <label className="block text-sm font-semibold text-primary-dark mb-2">Last Name</label>
          <input type="text" value={initialUser.LastName} disabled className="w-full p-3 bg-gray-50 border border-gray-200 rounded-[8px] text-gray-500 cursor-not-allowed" />
        </div>
      </div>

      <div>
        <label className="block text-sm font-semibold text-primary-dark mb-2">Email Address</label>
        <input type="email" value={initialUser.Email} disabled className="w-full p-3 bg-gray-50 border border-gray-200 rounded-[8px] text-gray-500 cursor-not-allowed" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-semibold text-primary-dark mb-2">Phone Number</label>
          <input 
            type="tel" 
            value={phone} 
            onChange={(e) => setPhone(e.target.value)}
            className="w-full p-3 border border-border-color rounded-[8px] focus:ring-1 focus:ring-accent-gold focus:border-accent-gold outline-none" 
            placeholder="+251..."
          />
        </div>
        <div>
          <label className="block text-sm font-semibold text-primary-dark mb-2">Address</label>
          <input 
            type="text" 
            value={address} 
            onChange={(e) => setAddress(e.target.value)}
            className="w-full p-3 border border-border-color rounded-[8px] focus:ring-1 focus:ring-accent-gold focus:border-accent-gold outline-none" 
            placeholder="City, Subcity"
          />
        </div>
      </div>

      <div className="flex justify-end pt-4">
        <button 
          type="submit" 
          disabled={loading}
          className="w-full sm:w-auto px-8 py-3.5 sm:py-3 bg-primary-dark text-white font-bold rounded-[6px] hover:opacity-90 transition-opacity shadow-sm disabled:opacity-50 text-sm sm:text-base text-center"
        >
          {loading ? "Saving..." : "Save Changes"}
        </button>
      </div>
    </form>
  );
}
