"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Modal from "@/components/Modal";
import ImageUpload from "@/components/ImageUpload";

export default function AddEventPage() {
  const router = useRouter();
  const [formData, setFormData] = useState<{
    title: string;
    description: string;
    date: string;
    startTime: string;
    endTime: string;
    maxParticipants: string;
    price: string;
    coverImage: string | null;
  }>({
    title: "",
    description: "",
    date: "",
    startTime: "",
    endTime: "",
    maxParticipants: "0",
    price: "0",
    coverImage: null,
  });
  const [modalState, setModalState] = useState({ isOpen: false, message: "" });
  const closeModal = () => setModalState({ ...modalState, isOpen: false });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(formData),
    });
    if (res.ok) router.push("/manager/events");
    else {
      const data = await res.json();
      setModalState({ isOpen: true, message: data.error || "Error creating event" });
    }
  };

  return (
    <div className="max-w-2xl mx-auto bg-white p-5 sm:p-8 rounded-[12px] shadow-sm border border-border-color min-w-0 max-w-full sm:max-w-2xl">
      <h1 className="text-xl sm:text-2xl font-serif font-bold text-primary-dark mb-4 sm:mb-6">Create Event</h1>
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm font-semibold text-primary-dark mb-1">Event Title</label>
          <input
            required
            type="text"
            value={formData.title}
            className="w-full p-2.5 sm:p-2.5 border border-border-color rounded-[8px] text-sm focus:ring-1 focus:ring-accent-gold focus:border-accent-gold outline-none"
            onChange={(e) => setFormData({ ...formData, title: e.target.value })}
            placeholder="e.g. Ethiopian Coffee Ceremony & Poetry Reading"
          />
        </div>

        {/* Event Cover Image Upload — 1:1 Square */}
        <div className="p-3.5 bg-primary-light/30 rounded-[12px] border border-border-color/60">
          <ImageUpload
            value={formData.coverImage}
            onChange={(url) => setFormData({ ...formData, coverImage: url })}
            folder="events"
            aspectRatio="1/1"
            label="Event Cover Image (1:1 Square)"
            helperText="Upload a square cover photo for this event (JPEG, PNG, WebP up to 5MB)"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-semibold text-primary-dark mb-1">Date</label>
            <input
              required
              type="date"
              value={formData.date}
              className="w-full p-2.5 sm:p-2.5 border border-border-color rounded-[8px] text-sm focus:ring-1 focus:ring-accent-gold focus:border-accent-gold outline-none"
              onChange={(e) => setFormData({ ...formData, date: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-primary-dark mb-1">Start Time</label>
            <input
              required
              type="time"
              value={formData.startTime}
              className="w-full p-2.5 sm:p-2.5 border border-border-color rounded-[8px] text-sm focus:ring-1 focus:ring-accent-gold focus:border-accent-gold outline-none"
              onChange={(e) => setFormData({ ...formData, startTime: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-primary-dark mb-1">End Time</label>
            <input
              required
              type="time"
              value={formData.endTime}
              className="w-full p-2.5 sm:p-2.5 border border-border-color rounded-[8px] text-sm focus:ring-1 focus:ring-accent-gold focus:border-accent-gold outline-none"
              onChange={(e) => setFormData({ ...formData, endTime: e.target.value })}
            />
          </div>
          <div>
            <label className="block text-sm font-semibold text-primary-dark mb-1">Maximum Participants (0 for unlimited)</label>
            <input
              type="number"
              min="0"
              value={formData.maxParticipants}
              className="w-full p-2.5 sm:p-2.5 border border-border-color rounded-[8px] text-sm focus:ring-1 focus:ring-accent-gold focus:border-accent-gold outline-none"
              onChange={(e) => setFormData({ ...formData, maxParticipants: e.target.value })}
            />
          </div>
          <div className="sm:col-span-2">
            <label className="block text-sm font-semibold text-primary-dark mb-1">Event Price (ETB, 0 for free)</label>
            <input
              type="number"
              min="0"
              step="0.01"
              value={formData.price}
              required
              className="w-full p-2.5 sm:p-2.5 border border-border-color rounded-[8px] text-sm focus:ring-1 focus:ring-accent-gold focus:border-accent-gold outline-none"
              onChange={(e) => setFormData({ ...formData, price: e.target.value })}
            />
          </div>
        </div>

        <div>
          <label className="block text-sm font-semibold text-primary-dark mb-1">Description</label>
          <textarea
            value={formData.description}
            className="w-full p-2.5 sm:p-2.5 border border-border-color rounded-[8px] text-sm focus:ring-1 focus:ring-accent-gold focus:border-accent-gold outline-none"
            rows={4}
            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
            placeholder="Details about the event program, featured speakers or activities..."
          />
        </div>

        <div className="flex flex-col-reverse sm:flex-row justify-end gap-3 sm:gap-4 mt-6 pt-2 border-t border-border-color/60">
          <button
            type="button"
            onClick={() => router.back()}
            className="w-full sm:w-auto min-h-[44px] px-5 py-2.5 border border-border-color rounded-[6px] text-gray-600 hover:bg-gray-50 flex items-center justify-center font-bold text-sm"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="w-full sm:w-auto min-h-[44px] px-6 py-2.5 bg-primary-dark text-white rounded-[6px] hover:opacity-90 flex items-center justify-center font-bold text-sm shadow-sm transition-opacity"
          >
            Save Event
          </button>
        </div>
      </form>
      <Modal
        isOpen={modalState.isOpen}
        message={modalState.message}
        onConfirm={closeModal}
        onCancel={closeModal}
      />
    </div>
  );
}
