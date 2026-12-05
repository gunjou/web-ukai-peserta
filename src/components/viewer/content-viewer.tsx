"use client";

import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogTitle,
} from "@/components/ui/dialog";
import { VisuallyHidden } from "@radix-ui/react-visually-hidden";
import { getAccessToken } from "@/lib/auth";
import { getMe } from "@/services/user.service";
import { X } from "lucide-react";
import { useEffect, useState } from "react";
import Image from "next/image";
import VideoPlayer from "./video-player";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;

  url: string;
  title: string;

  type: "document" | "video";
}

// helper untuk handle embed
function getEmbedUrl(url: string, type: "document" | "video") {
  if (!url) return url;

  const isDrive = url.includes("drive.google.com");

  // =========================
  // DOCUMENT
  // =========================
  if (type === "document") {
    if (isDrive) {
      const match = url.match(/\/d\/([^/]+)/);
      if (match && match[1]) {
        return `https://drive.google.com/file/d/${match[1]}/preview`;
      }
    }

    return url.replace("/view", "/preview");
  }

  // =========================
  // VIDEO
  // =========================
  if (type === "video") {
    if (isDrive) {
      // handle semua format drive
      const match = url.match(/\/d\/([^/]+)/);

      if (match && match[1]) {
        return `https://drive.google.com/file/d/${match[1]}/preview`;
      }

      // fallback kalau bukan format /d/
      if (url.includes("id=")) {
        const id = url.split("id=")[1].split("&")[0];
        return `https://drive.google.com/file/d/${id}/preview`;
      }

      // fallback terakhir
      return url.replace("/view", "/preview");
    }

    // non-drive video (mp4 dll)
    return url;
  }

  return url;
}

export default function ContentViewer({
  open,
  onOpenChange,
  url,
  title,
  type,
}: Props) {
  const embedUrl = getEmbedUrl(url, type);

  const [user, setUser] = useState<null | {
    name: string;
    email: string;
  }>(null);

  useEffect(() => {
    async function fetchUser() {
      const token = getAccessToken();
      if (!token) return;

      try {
        const res = await getMe(token);
        setUser(res.data);
      } catch (e) {
        console.error("Failed fetch user:", e);
      }
    }

    if (open) {
      fetchUser(); // 🔥 hanya fetch saat viewer dibuka
    }
  }, [open]);

  // Video file langsung (R2 presigned / mp4) pakai player sendiri; Drive & dokumen pakai iframe.
  const isFileVideo =
    type === "video" && !!url && !url.includes("drive.google.com");

  const watermark = user && (
    <div
      className="
                absolute
                inset-0
                z-[199]
                pointer-events-none
                flex
                flex-wrap
                text-black
                opacity-8
                text-2xl md:text-3xl
                font-bold
              "
    >
      {Array.from({ length: 18 }).map((_, i) => (
        <div
          key={i}
          className="
                    w-1/3
                    rotate-[-25deg]
                    text-center
                    py-6
                  "
        >
          {user.name}
        </div>
      ))}
    </div>
  );

  const logo = (
    <Image
      src="/images/logo_syndrome.svg"
      alt="Syndrome UKAI"
      width={50}
      height={50}
      className="
              absolute
              top-2
              right-2
              z-[210]
              opacity-80
              pointer-events-none
            "
    />
  );

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        className="
          p-0
          border-none
          !max-w-none
          w-screen
          h-screen
          rounded-none
          overflow-hidden

          gap-0 
          flex flex-col
          [&>button]:hidden
        "
      >
        <VisuallyHidden>
          <DialogTitle>{title}</DialogTitle>
          <DialogDescription></DialogDescription>
        </VisuallyHidden>

        {/* HEADER */}
        <div
          className="
            sticky top-0
            flex
            items-center
            justify-between
            pt-10
            md:pt-0
            px-3
            py-2
            bg-black/70
            backdrop-blur
            text-white
            z-[1000]
            shrink-0
          "
        >
          <p
            className="
              p-1.5
              text-sm
              md:text-base
              font-semibold
              truncate
              max-w-[85%]
            "
          >
            {title}
          </p>

          <button
            onClick={() => onOpenChange(false)}
            className="p-1.5 rounded-md hover:bg-white/10 transition"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        {/* CONTENT */}
        <div className="flex-1 bg-black relative z-0 min-h-0">
          {isFileVideo ? (
            <VideoPlayer src={url}>
              {watermark}
              {logo}
            </VideoPlayer>
          ) : (
            <>
              <iframe
                src={embedUrl}
                className="w-full h-full block border-0 relative z-0"
                allow="autoplay; fullscreen"
              />
              {watermark}
              {/* PROTECTION OVERLAY (pojok kanan) */}
              <div
                className={`
              absolute
              top-0.5
              right-0.5
              lg:w-[138px]
              lg:h-[80px]
              md:w-[70px]
              md:h-[70px]
              w-[70px]
              h-[70px]
              backdrop-blur-sm
              rounded-xl
              z-[200]
              ${type === "document" ? "bg-[#1e1e1e]/80" : "bg-black/80"}
  `}
              />

              {logo}
            </>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
