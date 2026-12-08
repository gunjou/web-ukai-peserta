"use client";

import { Clock, MapPin, Paperclip, Video } from "lucide-react";

import type { Schedule } from "@/types/schedule";

interface Props {
  schedule: Schedule;
  onClick: (schedule: Schedule) => void;
  lampiranCount?: number;
}

export default function ScheduleItem({
  schedule,
  onClick,
  lampiranCount = 0,
}: Props) {
  const isOnline = schedule.meeting_type === "online";

  return (
    <>
      {/* MOBILE */}
      <button
        type="button"
        onClick={() => onClick(schedule)}
        className={`
          relative flex w-full cursor-pointer items-center gap-1 rounded-md border px-1.5 py-1 text-left
          transition hover:opacity-80 sm:hidden
          ${
            isOnline
              ? "border-accent-blue bg-accent-blue/10"
              : "border-primary bg-[#d38c0e]/20"
          }
        `}
        title={schedule.name}
      >
        {isOnline ? (
          <Video className="h-3 w-3 shrink-0 text-accent-blue" />
        ) : (
          <MapPin className="h-3 w-3 shrink-0 text-primary" />
        )}

        <span
          className={`
            truncate text-[8px] font-semibold
            ${isOnline ? "text-accent-blue" : "text-primary"}
          `}
        >
          {isOnline ? "Online" : "Offline"}
        </span>
        {lampiranCount > 0 && (
          <span
            aria-label="Ada materi pertemuan"
            className="absolute -right-1 -top-1 h-2 w-2 rounded-full bg-emerald-500 ring-2 ring-background"
          />
        )}
      </button>

      {/* TABLET / DESKTOP */}
      <button
        type="button"
        onClick={() => onClick(schedule)}
        className={`
          hidden w-full cursor-pointer rounded-md border p-1.5 text-left transition hover:shadow-sm
          sm:block sm:rounded-lg sm:p-2
          ${
            isOnline
              ? "border-accent-blue bg-accent-blue/10 hover:bg-accent-blue/20"
              : "border-primary bg-[#d38c0e]/20 hover:bg-[#d38c0e]/30"
          }
        `}
      >
        {/* TITLE */}
        <div className="flex items-start gap-1.5">
          <div
            className={`mt-0.5 shrink-0 ${
              isOnline ? "text-accent-blue" : "text-primary"
            }`}
          >
            {isOnline ? (
              <Video className="h-3 w-3" />
            ) : (
              <MapPin className="h-3 w-3" />
            )}
          </div>

          <p className="line-clamp-2 text-[9px] font-semibold leading-tight text-foreground sm:text-[11px]">
            {schedule.name}
          </p>
        </div>

        {/* TIME */}
        <div className="mt-1 flex items-center gap-1 text-[10px] font-medium text-muted-foreground">
          <Clock className="h-2.5 w-2.5 shrink-0" />

          <span className="whitespace-nowrap">
            {schedule.start_time} - {schedule.end_time}
          </span>
          {lampiranCount > 0 && (
            <span
              title={`${lampiranCount} materi pertemuan`}
              className="ml-auto inline-flex shrink-0 items-center gap-0.5 rounded bg-emerald-100 px-1 text-[9px] font-semibold text-emerald-700 dark:bg-emerald-950/40 dark:text-emerald-300"
            >
              <Paperclip className="h-2.5 w-2.5" />
              {lampiranCount}
            </span>
          )}
        </div>

        {schedule.topik && (
          <p className="mt-1 truncate text-[10px] text-muted-foreground">
            {schedule.topik}
          </p>
        )}
      </button>
    </>
  );
}
