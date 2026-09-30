import { prisma } from "@/lib/prisma";
import { notFound } from "next/navigation";
import { cookies } from "next/headers";
import { verifyJwt } from "@/lib/auth";
import Link from "next/link";
import RegisterButton from "./RegisterButton";

import { CalendarDays, Clock, Users, MapPin, ArrowLeft } from "lucide-react";

export default async function EventDetailsPage({ params, searchParams }: { params: Promise<{ id: string }>, searchParams: Promise<{ tx_ref?: string }> }) {
  const resolvedParams = await params;
  const resolvedSearchParams = await searchParams;

  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  let user: any = null;
  if (token) {
    user = await verifyJwt(token);
  }

  // Handle Return from Chapa
  if (resolvedSearchParams.tx_ref && user) {
    try {
      const verifyRes = await fetch(`https://api.chapa.co/v1/transaction/verify/${resolvedSearchParams.tx_ref}`, {
        headers: { Authorization: `Bearer ${process.env.CHAPA_SECRET_KEY}` },
        cache: 'no-store'
      });
      const verifyData = await verifyRes.json();
      console.log("Chapa Verify Status HTTP:", verifyRes.status);
      console.log("Chapa Verify Data:", verifyData);
      
      if (verifyData.status === "success") {
        await prisma.eventRegistration.upsert({
          where: { EventID_UserID: { EventID: resolvedParams.id, UserID: user.userId } },
          update: { Status: "Registered", PaymentStatus: "Paid" },
          create: { EventID: resolvedParams.id, UserID: user.userId, PaymentStatus: "Paid" }
        });
      }
    } catch (e) {
      console.error("Payment verification failed", e);
    }
  }
  
  const event = await prisma.event.findUnique({
    where: { EventID: resolvedParams.id },
    include: {
      Registrations: true
    }
  });

  const isStaff = user?.role === "Manager" || user?.role === "Administrator";
  if (!event || (event.Hidden && !isStaff)) notFound();

  const isRegistered = user ? event.Registrations.some(r => r.UserID === user.userId && r.Status === "Registered") : false;
  const registeredCount = event.Registrations.filter(r => r.Status === "Registered").length;
  const isFull = event.MaxParticipants > 0 && registeredCount >= event.MaxParticipants;
  const eventImage = (event as any).CoverImage || (event as any).ImageUrl;

  const d = new Date(event.EventDate);
  const month = d.toLocaleDateString("en-US", { month: "short" }).toUpperCase();
  const day = d.getDate();

  return (
    <div style={{ background: "#F7F4EE" }} className="min-h-screen py-10">
      <div className="max-w-5xl mx-auto px-4 md:px-8">
        <Link
          href="/events"
          className="inline-flex items-center gap-2 text-sm font-semibold text-text-muted hover:text-primary-dark transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Events
        </Link>

        <div
          className="bg-white rounded-[12px] border border-border-color overflow-hidden"
          style={{ boxShadow: "0 2px 8px rgba(53,34,20,0.05)" }}
        >
          <div className="flex flex-col md:flex-row">
            {/* LEFT (Desktop) / TOP (Mobile) — 1:1 Square Event Image */}
            <div className="md:w-5/12 flex-shrink-0 bg-stone-50/50 p-4 md:p-6 flex items-center justify-center">
              <div className="w-48 sm:w-60 md:w-full aspect-square relative overflow-hidden rounded-[8px] bg-gradient-to-br from-amber-50 to-stone-100 flex items-center justify-center shadow-soft-sm">
                {eventImage ? (
                  <img
                    src={eventImage}
                    alt={event.Title}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center gap-2">
                    <CalendarDays className="w-16 h-16 text-accent-gold opacity-30" strokeWidth={1} />
                    <span className="text-xs uppercase font-bold tracking-widest text-text-muted/70">
                      {month} {day}
                    </span>
                  </div>
                )}
                {/* Date badge */}
                <span
                  className="absolute top-3 right-3 flex items-center gap-1.5 text-xs font-semibold px-2.5 py-1.5 rounded-[6px]"
                  style={{ background: "#352214", color: "#D4A359" }}
                >
                  <CalendarDays className="w-3.5 h-3.5" />
                  {month} {day}
                </span>
              </div>
            </div>

            {/* RIGHT (Desktop) / BOTTOM (Mobile) — Event details */}
            <div className="p-6 md:p-8 md:w-7/12 flex flex-col justify-between">
              <div>
                <div className="flex justify-between items-start mb-3 gap-2">
                  <span
                    className="text-xs font-bold uppercase tracking-widest"
                    style={{ color: "#D4A359" }}
                  >
                    {event.EventDate.toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}
                  </span>
                  <span
                    className="badge text-xs"
                    style={
                      event.Price > 0
                        ? { background: "#FDF8F0", color: "#D4A359" }
                        : { background: "#E2F0D9", color: "#385723" }
                    }
                  >
                    {event.Price > 0 ? `${event.Price} ETB` : "Free Event"}
                  </span>
                </div>

                <h1 className="font-serif font-bold text-primary-dark mb-3 text-2xl md:text-3xl leading-tight">
                  {event.Title}
                </h1>

                {/* Event Key Info */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-text-muted mb-6 bg-primary-light/40 p-3.5 rounded-[8px] border border-border-color/50">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4 text-accent-gold shrink-0" />
                    <span>{event.StartTime}{event.EndTime ? ` – ${event.EndTime}` : ""}</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="w-4 h-4 text-accent-gold shrink-0" />
                    <span>4 kilo, Addis Ababa</span>
                  </div>
                  <div className="flex items-center gap-2 sm:col-span-2">
                    <Users className="w-4 h-4 text-accent-gold shrink-0" />
                    <span>
                      {event.MaxParticipants > 0 ? (
                        <>
                          <strong className="text-primary-dark">{registeredCount}</strong> / {event.MaxParticipants} spots filled
                        </>
                      ) : (
                        "Unlimited seating"
                      )}
                    </span>
                  </div>
                </div>

                {/* Description */}
                <div className="text-sm text-text-muted leading-relaxed mb-6 whitespace-pre-wrap">
                  {event.Description || "No description provided for this event."}
                </div>
              </div>

              {/* Action controls */}
              <div className="pt-6 border-t border-border-color">
                {!user ? (
                  <div
                    className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 p-4 rounded-[8px]"
                    style={{ background: "#F7F4EE" }}
                  >
                    <p className="text-sm text-text-muted">
                      Please log in to register for this event.
                    </p>
                    <Link
                      href="/login"
                      className="shrink-0 px-6 py-2.5 rounded-[6px] text-sm font-semibold transition-opacity hover:opacity-90"
                      style={{ background: "#352214", color: "#FFFFFF" }}
                    >
                      Login to Register
                    </Link>
                  </div>
                ) : user.role === 'Administrator' || user.role === 'Manager' ? (
                  <div className="p-3 bg-gray-50 border border-gray-200 rounded-[6px] text-xs text-gray-500 font-semibold text-center">
                    Staff account (Registration disabled)
                  </div>
                ) : isFull && !isRegistered ? (
                  <div className="p-3 bg-gray-100 border border-gray-200 rounded-[6px] text-sm text-gray-600 font-bold text-center">
                    Event Full
                  </div>
                ) : (
                  <RegisterButton eventId={event.EventID} isRegistered={isRegistered} />
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
