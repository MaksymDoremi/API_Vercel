/* eslint-disable @next/next/no-img-element -- Paddock photos are user-provided URLs from shared records. */
"use client";

import { useState } from "react";
import { Heart, MoveUpRight, UsersRound } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import type { PaddockRecord } from "@/lib/paddock";

interface PaddockRecordCardProps {
  record: PaddockRecord;
  favorite: boolean;
  onFavorite: (record: PaddockRecord) => void;
  onOpen: (record: PaddockRecord) => void;
}

export function PaddockRecordCard({ record, favorite, onFavorite, onOpen }: PaddockRecordCardProps) {
  const [failedImageUrl, setFailedImageUrl] = useState<string | null>(null);
  const imageUrl = record.data.imageUrl;
  const imageUnavailable = !imageUrl || imageUrl === failedImageUrl;

  return (
    <Card className="paddock-record-card group border-[#d9d5cb] bg-white text-[#171a19] shadow-[0_12px_32px_rgba(23,26,25,0.055)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_18px_42px_rgba(23,26,25,0.12)]">
      <div className="relative aspect-[1.08] overflow-hidden bg-[#e6e2d8]">
        {imageUrl && !imageUnavailable ? (
          <img
            src={imageUrl}
            alt={`${record.data.name}${record.data.recordType === "team" ? " team" : " portrait"}`}
            loading="lazy"
            referrerPolicy="no-referrer"
            onError={() => setFailedImageUrl(imageUrl)}
            className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.035]"
          />
        ) : (
          <div className="paddock-card-fallback flex size-full items-center justify-center" aria-hidden="true">
            <span>{record.data.symbol}</span>
          </div>
        )}
        <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-2">
          <Badge variant="secondary" className="border border-white/30 bg-[#171a19]/80 text-white backdrop-blur-sm">{record.data.category}</Badge>
          <Button
            type="button"
            size="icon"
            variant="outline"
            aria-label={favorite ? `Remove ${record.data.name} from favorites` : `Add ${record.data.name} to favorites`}
            aria-pressed={favorite}
            onClick={() => onFavorite(record)}
            className="size-9 cursor-pointer rounded-full border-white/55 bg-white/90 text-[#171a19] shadow-sm hover:bg-white"
          >
            <Heart aria-hidden="true" className={favorite ? "fill-[#bb4432] text-[#bb4432]" : ""} />
          </Button>
        </div>
        <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-1" style={{ backgroundColor: record.data.teamColor }} />
        {record.data.number && (
          <span className="absolute bottom-4 left-4 rounded-full bg-[#e7b43c] px-3 py-1.5 text-xs font-bold tracking-wide text-[#171a19]">#{record.data.number}</span>
        )}
      </div>

      <CardContent className="flex min-h-44 flex-col px-5 py-5 sm:px-6">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[10px] font-bold tracking-[0.2em] text-[#727873] uppercase">{record.data.recordType === "team" ? "Team" : "Driver"}</p>
            <button type="button" onClick={() => onOpen(record)} className="mt-1 block max-w-full cursor-pointer truncate text-left text-xl font-semibold tracking-[-0.035em] hover:underline hover:decoration-[#e7b43c] hover:decoration-2 hover:underline-offset-4">
              {record.data.name}
            </button>
          </div>
          <span className="mt-1 flex size-8 shrink-0 items-center justify-center rounded-full bg-[#f2efe8] text-[#626a65]" aria-hidden="true">
            <UsersRound className="size-4" />
          </span>
        </div>
        <p className="mt-2 min-h-5 truncate text-sm text-[#69716c]">
          {record.data.subtitle || (record.data.recordType === "driver" ? "Driver" : "Racing team")}
        </p>
        <div className="mt-auto flex items-center justify-between gap-3 border-t border-[#e6e2d8] pt-4">
          <span className="text-xs font-medium text-[#727873]">{record.data.country || "Open profile"}</span>
          <Button type="button" variant="ghost" size="sm" onClick={() => onOpen(record)} className="cursor-pointer rounded-full px-2 text-[#171a19] hover:bg-[#f2efe8]">
            Profile <MoveUpRight data-icon="inline-end" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}
