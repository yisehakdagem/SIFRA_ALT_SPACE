"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { CalendarDays, Plus, Pencil, EyeOff, Eye } from "lucide-react";

type Event = {
  EventID: string;
  Title: string;
  Status: string;
  Hidden: boolean;
  EventDate: string;
  StartTime: string;
  EndTime: string;
  MaxParticipants: number;
  Registrations: Array<{ Status: string }>;
};

export default function EventManagementPage() {
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/events")
      .then((res) => res.json())
      .then((data) => { setEvents(data); setLoading(false); });
  }, []);

  const handleToggleHide = async (eventId: string) => {
    try {
      const res = await fetch(`/api/events/${eventId}`, { method: "PATCH" });
      if (res.ok) {
        const updatedEvent = await res.json();
        setEvents(events.map((e) => (e.EventID === updatedEvent.EventID ? updatedEvent : e)));
      }
    } catch (err) {
      console.error(err);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 bg-border-color animate-pulse rounded-[6px]" />
        <div className="bg-white rounded-[12px] border border-border-color p-6 space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="h-10 bg-border-color/50 animate-pulse rounded-[6px]" />
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="font-serif font-bold text-primary-dark mb-1 text-2xl sm:text-3xl">
            Event Management
          </h1>
          <p className="text-text-muted text-sm">Manage upcoming and past events.</p>
        </div>
        <Link
          href="/manager/events/add"
          className="w-full sm:w-auto flex items-center justify-center gap-2 px-5 py-2.5 rounded-[6px] text-sm font-semibold transition-opacity hover:opacity-90 min-h-[44px]"
          style={{ background: "#352214", color: "#FFFFFF" }}
        >
          <Plus className="w-4 h-4" />
          Create Event
        </Link>
      </div>

      {/* Table Card */}
      <div
        className="bg-white rounded-[12px] border border-border-color overflow-hidden"
        style={{ boxShadow: "0 2px 8px rgba(53,34,20,0.05)" }}
      >
        {/* Desktop Table (Preserved exactly as-is on md:) */}
        <table className="min-w-full hidden md:table">
          <thead>
            <tr style={{ background: "#F7F4EE", borderBottom: "1px solid #E0DCD3" }}>
              {["Date / Time", "Title", "Status", "Registrations", "Actions"].map((h, i) => (
                <th
                  key={h}
                  className={`px-6 py-4 text-xs font-semibold text-text-muted uppercase tracking-widest ${i === 4 ? "text-right" : "text-left"}`}
                >
                  {h}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {events.map((event, i) => {
              const activeRegs = (event.Registrations || []).filter(
                (r) => r.Status === "Registered"
              ).length;

              return (
                <tr
                  key={event.EventID}
                  style={{ borderBottom: i < events.length - 1 ? "1px solid #E0DCD3" : "none" }}
                >
                  {/* Date/Time */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="font-semibold text-primary-dark">
                      {new Date(event.EventDate).toLocaleDateString("en-US", {
                        month: "short", day: "numeric", year: "numeric",
                      })}
                    </div>
                    <div className="text-text-muted text-xs mt-0.5">
                      {event.StartTime} – {event.EndTime}
                    </div>
                  </td>

                  {/* Title */}
                  <td className="px-6 py-4 text-sm font-semibold text-primary-dark whitespace-nowrap">
                    {event.Title}
                  </td>

                  {/* Status badges */}
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex gap-2 items-center flex-wrap">
                      <span
                        className="badge text-xs"
                        style={
                          event.Status === "Upcoming"
                            ? { background: "#E2F0D9", color: "#385723" }
                            : event.Status === "Completed"
                            ? { background: "#F7F4EE", color: "#706F6F" }
                            : { background: "rgba(212,163,89,0.15)", color: "#D4A359" }
                        }
                      >
                        {event.Status}
                      </span>
                      {event.Hidden && (
                        <span className="badge text-xs" style={{ background: "#FCE4D6", color: "#C65911" }}>
                          Hidden
                        </span>
                      )}
                    </div>
                  </td>

                  {/* Registrations */}
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-text-muted">
                    {activeRegs} / {event.MaxParticipants > 0 ? event.MaxParticipants : "Unlimited"}
                  </td>

                  {/* Actions */}
                  <td className="px-6 py-4 whitespace-nowrap text-right">
                    <div className="flex items-center justify-end gap-2">
                      <Link
                        href={`/manager/events/${event.EventID}`}
                        className="flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-[4px] min-h-[32px]"
                        style={{ background: "rgba(212,163,89,0.15)", color: "#D4A359" }}
                      >
                        <Pencil className="w-3 h-3" /> Edit
                      </Link>
                      <button
                        onClick={() => handleToggleHide(event.EventID)}
                        className="flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-[4px] min-h-[32px]"
                        style={
                          event.Hidden
                            ? { background: "#E2F0D9", color: "#385723" }
                            : { background: "#FCE4D6", color: "#C65911" }
                        }
                      >
                        {event.Hidden ? (
                          <><Eye className="w-3 h-3" /> Unhide</>
                        ) : (
                          <><EyeOff className="w-3 h-3" /> Hide</>
                        )}
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
            {events.length === 0 && (
              <tr>
                <td colSpan={5} className="px-6 py-10 text-center">
                  <CalendarDays className="w-10 h-10 text-border-color mx-auto mb-2" strokeWidth={1} />
                  <p className="text-sm text-text-muted">No events found.</p>
                </td>
              </tr>
            )}
          </tbody>
        </table>

        {/* Mobile Event Cards */}
        <div className="md:hidden divide-y divide-border-color">
          {events.map((event) => {
            const activeRegs = (event.Registrations || []).filter(
              (r) => r.Status === "Registered"
            ).length;

            return (
              <div key={event.EventID} className="p-4 space-y-3">
                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-serif font-bold text-base text-primary-dark break-words">{event.Title}</h3>
                  <div className="flex gap-1.5 shrink-0 flex-wrap justify-end">
                    <span
                      className="badge text-[11px]"
                      style={
                        event.Status === "Upcoming"
                          ? { background: "#E2F0D9", color: "#385723" }
                          : event.Status === "Completed"
                          ? { background: "#F7F4EE", color: "#706F6F" }
                          : { background: "rgba(212,163,89,0.15)", color: "#D4A359" }
                      }
                    >
                      {event.Status}
                    </span>
                    {event.Hidden && (
                      <span className="badge text-[11px]" style={{ background: "#FCE4D6", color: "#C65911" }}>
                        Hidden
                      </span>
                    )}
                  </div>
                </div>

                <div className="bg-primary-light/50 p-2.5 rounded-[8px] text-xs space-y-1">
                  <div className="flex justify-between">
                    <span className="text-text-muted">Date:</span>
                    <span className="font-medium text-primary-dark">
                      {new Date(event.EventDate).toLocaleDateString("en-US", {
                        month: "short", day: "numeric", year: "numeric",
                      })}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-text-muted">Time:</span>
                    <span className="font-medium text-primary-dark">
                      {event.StartTime} – {event.EndTime}
                    </span>
                  </div>
                  <div className="flex justify-between pt-1 border-t border-border-color/40">
                    <span className="text-text-muted">Registrations:</span>
                    <span className="font-semibold text-primary-dark">
                      {activeRegs} / {event.MaxParticipants > 0 ? event.MaxParticipants : "Unlimited"}
                    </span>
                  </div>
                </div>

                <div className="flex gap-2 pt-1">
                  <Link
                    href={`/manager/events/${event.EventID}`}
                    className="flex-1 min-h-[40px] flex items-center justify-center gap-1.5 text-xs font-bold rounded-[6px] border border-border-color bg-white text-primary-dark hover:bg-gray-50 transition-colors"
                  >
                    <Pencil className="w-3.5 h-3.5 text-accent-gold" /> Edit
                  </Link>
                  <button
                    onClick={() => handleToggleHide(event.EventID)}
                    className="flex-1 min-h-[40px] flex items-center justify-center gap-1.5 text-xs font-bold rounded-[6px] transition-colors"
                    style={
                      event.Hidden
                        ? { background: "#E2F0D9", color: "#385723" }
                        : { background: "#FCE4D6", color: "#C65911" }
                    }
                  >
                    {event.Hidden ? (
                      <><Eye className="w-3.5 h-3.5" /> Unhide</>
                    ) : (
                      <><EyeOff className="w-3.5 h-3.5" /> Hide</>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
          {events.length === 0 && (
            <div className="p-8 text-center">
              <CalendarDays className="w-10 h-10 text-border-color mx-auto mb-2" strokeWidth={1} />
              <p className="text-sm text-text-muted">No events found.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
