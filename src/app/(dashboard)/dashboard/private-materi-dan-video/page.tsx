"use client";

// Halaman private gabungan (dibuka dari menu bawah di HP).
import { useState } from "react";
import MateriBrowser from "@/components/materi/materi-browser";
import MentorNote from "@/components/materi/mentor-note";

export default function PrivatePage() {
  const [tab, setTab] = useState<"document" | "video">("document");

  return (
    <MateriBrowser
      key={tab}
      type={tab}
      source="private"
      title="Private Class"
      badge="PRO"
      description={<MentorNote label="Konten eksklusif" />}
      headerExtra={
        <div className="flex gap-1 rounded-xl border bg-card p-1 w-fit">
          {(["document", "video"] as const).map((t) => (
            <button
              key={t}
              onClick={() => setTab(t)}
              aria-pressed={tab === t}
              className={`rounded-lg px-4 py-1.5 text-sm font-medium transition-colors ${
                tab === t ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground"
              }`}
            >
              {t === "document" ? "Materi" : "Video"}
            </button>
          ))}
        </div>
      }
    />
  );
}
