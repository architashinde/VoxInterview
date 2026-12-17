import Link from "next/link";
import Image from "next/image";
import { ReactNode } from "react";
import { getCurrentUser, isAuthenticated } from "@/lib/actions/auth.action";
import { getInterviewByUserId } from "@/lib/actions/general.action";
import { redirect } from "next/navigation";
import ProfileMenu from "@/components/ProfileMenu";

const RootLayout = async ({ children }: { children: ReactNode }) => {
  const isUserAuthenticated = await isAuthenticated();
  if (!isUserAuthenticated) redirect("/sign-in");

  const user = await getCurrentUser();
  const interviews = user ? await getInterviewByUserId(user.id) : [];

  return (
    <div>
      <nav className="flex items-center gap-2 p-6">
        <Link href="/" className="flex items-center gap-2">
          <Image src="/logo.png" alt="Logo" width={32} height={32} />
          <h2 className="text-primary-100">VoxInterview</h2>
        </Link>
        {user && (
          <ProfileMenu
            name={user.name || "User"}
            email={user.email}
            interviewCount={interviews?.length ?? 0}
          />
        )}
      </nav>
      <div className="root-layout">{children}</div>
    </div>
  );
};

export default RootLayout;