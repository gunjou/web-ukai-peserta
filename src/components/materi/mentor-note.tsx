"use client";

import { useUserStore } from "@/stores/user.store";

/** "Konten eksklusif bersama kak <mentor>" untuk halaman private. */
export default function MentorNote({ label }: { label: string }) {
  const mentorName = useUserStore((s) => s.user?.mentorships?.[0]?.mentor_name) || "Mentor";
  return (
    <>
      {label} bersama kak <span className="font-semibold text-primary">{mentorName}</span>
    </>
  );
}
