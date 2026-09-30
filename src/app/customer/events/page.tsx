import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { verifyJwt } from "@/lib/auth";
import Link from "next/link";

export default async function CustomerEventsPage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  const user: any = await verifyJwt(token as string);

  const registrations = await prisma.eventRegistration.findMany({
    where: { UserID: user.userId },
    include: { Event: true },
    orderBy: { Event: { EventDate: 'desc' } }
  });

  return (
    <div className="max-w-5xl mx-auto">
      <h1 className="text-2xl sm:text-3xl font-serif font-bold text-olive mb-6 sm:mb-8">My Events</h1>
      
      {registrations.length === 0 ? (
        <div className="bg-white p-8 sm:p-12 rounded-2xl shadow-sm text-center border border-gray-100">
          <p className="text-gray-500 mb-4 text-sm sm:text-base">You haven&apos;t registered for any events yet.</p>
          <Link href="/events" className="inline-block px-6 py-2.5 bg-olive text-white rounded font-bold hover:bg-olive-dark transition-colors text-sm">Browse Events</Link>
        </div>
      ) : (
        <div className="space-y-4">
          {registrations.map((reg) => (
            <div key={reg.RegistrationID} className="bg-white rounded-xl shadow-sm border border-gray-100 p-4 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center gap-4 sm:gap-6">
              <div className="bg-olive text-white p-3 sm:p-4 rounded-lg text-center w-full sm:w-auto min-w-[100px] sm:min-w-[120px] flex sm:flex-col items-center justify-between sm:justify-center px-4 sm:px-2">
                <div className="text-xs sm:text-sm uppercase tracking-wider font-semibold">{reg.Event.EventDate.toLocaleDateString('en-US', { month: 'short' })}</div>
                <div className="text-2xl sm:text-3xl font-bold">{reg.Event.EventDate.getDate()}</div>
                <div className="text-xs sm:hidden font-mono">{reg.Event.EventDate.toLocaleDateString('en-US', { weekday: 'short' })}</div>
              </div>
              
              <div className="flex-1 w-full min-w-0">
                <h3 className="text-lg sm:text-xl font-bold text-gray-900 break-words">{reg.Event.Title}</h3>
                <div className="flex flex-wrap items-center gap-2 sm:gap-x-4 sm:gap-y-2 mt-2 text-xs sm:text-sm text-gray-500 font-medium">
                  <span>{reg.Event.StartTime} - {reg.Event.EndTime}</span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${reg.PaymentStatus === 'Paid' ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800'}`}>
                    Payment: {reg.PaymentStatus}
                  </span>
                  <span className={`px-2 py-0.5 rounded-full text-xs font-bold ${reg.Event.EventDate >= new Date() ? 'bg-blue-100 text-blue-800' : 'bg-gray-100 text-gray-800'}`}>
                    {reg.Event.EventDate >= new Date() ? "Upcoming" : "Past"}
                  </span>
                </div>
              </div>
              
              <div className="w-full sm:w-auto">
                <Link href={`/events/${reg.EventID}`} className="block w-full sm:w-auto text-center px-6 py-2.5 border border-gray-200 text-gray-700 rounded font-bold hover:bg-gray-50 transition-colors text-sm">
                  View Details
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
