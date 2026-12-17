"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState, useTransition } from "react";
import { signOut } from "@/lib/actions/auth.action";

type ProfileMenuProps = {
  name: string;
  email: string;
  interviewCount: number;
};

const ProfileMenu = ({ name, email, interviewCount }: ProfileMenuProps) => {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [pending, startTransition] = useTransition();
  const menuRef = useRef<HTMLDivElement>(null);
  const initial = (name || email || "U").charAt(0).toUpperCase();

  useEffect(() => {
    const onPointerDown = (event: MouseEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", onPointerDown);
    return () => document.removeEventListener("mousedown", onPointerDown);
  }, []);

  const handleLogout = () => {
    startTransition(async () => {
      await signOut();
      router.push("/sign-in");
      router.refresh();
    });
  };

  return (
    <div className="relative ml-auto" ref={menuRef}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        className="flex items-center gap-3 rounded-full border border-primary-200/30 bg-dark-200 px-3 py-2 text-left hover:bg-dark-200/80"
        aria-expanded={open}
        aria-haspopup="menu"
      >
        <span className="flex size-9 items-center justify-center rounded-full bg-primary-200 text-sm font-bold text-dark-100">
          {initial}
        </span>
        <span className="hidden sm:block">
          <span className="block text-sm font-semibold text-primary-100">
            {name || "Profile"}
          </span>
          <span className="block text-xs text-light-400">
            {interviewCount} interview{interviewCount === 1 ? "" : "s"}
          </span>
        </span>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-20 mt-2 w-64 rounded-2xl border border-primary-200/20 bg-[#12141A] p-2 shadow-xl"
        >
          <div className="border-b border-primary-200/10 px-3 py-3">
            <p className="truncate text-sm font-semibold text-primary-100">
              {name || "User"}
            </p>
            <p className="truncate text-xs text-light-400">{email}</p>
          </div>
          <Link
            href="/profile"
            role="menuitem"
            className="mt-1 block rounded-xl px-3 py-2 text-sm text-primary-100 hover:bg-dark-200"
            onClick={() => setOpen(false)}
          >
            View profile & feedback
          </Link>
          <button
            type="button"
            role="menuitem"
            disabled={pending}
            onClick={handleLogout}
            className="mt-1 w-full rounded-xl px-3 py-2 text-left text-sm text-destructive-100 hover:bg-dark-200 disabled:opacity-60"
          >
            {pending ? "Signing out..." : "Log out"}
          </button>
        </div>
      )}
    </div>
  );
};

export default ProfileMenu;