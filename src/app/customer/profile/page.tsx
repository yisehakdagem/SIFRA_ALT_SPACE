import { prisma } from "@/lib/prisma";
import { cookies } from "next/headers";
import { verifyJwt } from "@/lib/auth";
import ProfileClientView from "./ProfileClientView";

export default async function CustomerProfilePage() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth_token")?.value;
  const userJwt: any = await verifyJwt(token as string);

  const user = await prisma.user.findUnique({
    where: { UserID: userJwt.userId }
  });

  if (!user) return <div>User not found</div>;

  return (
    <div className="max-w-3xl mx-auto">
      <h1 className="text-2xl sm:text-3xl font-serif font-bold text-olive mb-6 sm:mb-8">My Profile</h1>
      
      <div className="bg-white p-4 sm:p-8 rounded-2xl shadow-sm border border-gray-100">
        <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-4 sm:gap-6 mb-6 sm:mb-8 border-b border-gray-100 pb-6 sm:pb-8">
          <div className="w-16 h-16 sm:w-20 sm:h-20 shrink-0 bg-gold text-olive rounded-full flex items-center justify-center text-2xl sm:text-3xl font-bold shadow-sm overflow-hidden">
            {user.ProfileImage ? (
              <img
                src={user.ProfileImage}
                alt={`${user.FirstName} ${user.LastName}`}
                className="w-full h-full object-cover"
              />
            ) : (
              <>{user.FirstName.charAt(0)}{user.LastName.charAt(0)}</>
            )}
          </div>
          <div className="min-w-0 max-w-full">
            <h2 className="text-xl sm:text-2xl font-bold text-gray-900 break-words">{user.FirstName} {user.LastName}</h2>
            <p className="text-gray-500 text-sm break-all">{user.Email}</p>
            <p className="text-xs text-gray-400 mt-1 uppercase tracking-wider">Member since {user.DateRegistered.toLocaleDateString()}</p>
          </div>
        </div>

        <ProfileClientView initialUser={user} />
      </div>
    </div>
  );
}
