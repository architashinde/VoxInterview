"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";

type BackButtonProps = {
  href?: string;
  label?: string;
};

const BackButton = ({ href = "/", label = "Back" }: BackButtonProps) => {
  const router = useRouter();

  if (href) {
    return (
      <Link
        href={href}
        className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-primary-200 hover:underline"
      >
        ← {label}
      </Link>
    );
  }

  return (
    <button
      type="button"
      onClick={() => router.back()}
      className="inline-flex w-fit items-center gap-2 text-sm font-semibold text-primary-200 hover:underline"
    >
      ← {label}
    </button>
  );
};

export default BackButton;