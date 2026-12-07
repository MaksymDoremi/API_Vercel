/* eslint-disable @next/next/no-img-element -- Shared roster photos are user-provided URLs. */
"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import type { PaddockRecord } from "@/lib/paddock";

interface PaddockProfileDetailProps {
  record: PaddockRecord | null;
  onOpenChange: (open: boolean) => void;
  onEdit: (record: PaddockRecord) => void;
  onDelete: (record: PaddockRecord) => void;
}

export function PaddockProfileDetail({ record, onOpenChange, onEdit, onDelete }: PaddockProfileDetailProps) {
  const [imageUnavailable, setImageUnavailable] = useState(false);
  const imageUrl = record?.data.imageUrl;

  return (
    <Dialog open={Boolean(record)} onOpenChange={onOpenChange}>
      {record && (
        <DialogContent className="max-h-[min(90vh,760px)] overflow-y-auto border-[#d9d5cb] bg-[#f7f5ef] text-[#171a19] sm:max-w-2xl">
          <DialogHeader>
            <div className="flex flex-wrap items-center gap-2 pr-8">
              <Badge variant="outline" className="border-[#d9d5cb] bg-white text-[#4e5751]">{record.data.category}</Badge>
              <Badge variant="secondary" className="bg-[#f2d47f] text-[#171a19]">{record.data.recordType === "team" ? "Team" : "Driver"}</Badge>
            </div>
            <DialogTitle className="pt-1 text-2xl font-semibold text-[#171a19]">{record.data.name}</DialogTitle>
            <DialogDescription className="text-[#69716c]">{record.data.subtitle || "Profile from Vašek’s shared Paddock workspace."}</DialogDescription>
          </DialogHeader>
          <div className="grid gap-5 sm:grid-cols-[0.85fr_1.15fr]">
            <figure className="flex flex-col gap-2">
              <div className="aspect-[1.12] overflow-hidden rounded-xl border-b-4 bg-[#e6e2d8]" style={{ borderBottomColor: record.data.teamColor }}>
                {imageUrl && !imageUnavailable ? (
                  <img src={imageUrl} alt={`${record.data.name} profile`} referrerPolicy="no-referrer" onError={() => setImageUnavailable(true)} className="size-full object-cover" />
                ) : <div className="paddock-card-fallback flex size-full items-center justify-center" aria-hidden="true"><span>{record.data.symbol}</span></div>}
              </div>
              {record.data.imageSource && (
                <figcaption><a href={record.data.imageSource} target="_blank" rel="noopener noreferrer" className="text-sm font-medium text-[#6c5316] underline underline-offset-4">Photo source and license<span className="sr-only"> (opens in a new tab)</span></a></figcaption>
              )}
            </figure>
            <div className="flex flex-col gap-4">
              <dl className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-[#e1ddd3] bg-white p-3"><dt className="text-[10px] font-bold tracking-[0.15em] text-[#727873] uppercase">Series</dt><dd className="mt-1 text-sm font-semibold">{record.data.category}</dd></div>
                <div className="rounded-xl border border-[#e1ddd3] bg-white p-3"><dt className="text-[10px] font-bold tracking-[0.15em] text-[#727873] uppercase">Number</dt><dd className="mt-1 text-sm font-semibold">{record.data.number ? `#${record.data.number}` : "Not listed"}</dd></div>
                {record.data.team && <div className="rounded-xl border border-[#e1ddd3] bg-white p-3"><dt className="text-[10px] font-bold tracking-[0.15em] text-[#727873] uppercase">Team</dt><dd className="mt-1 text-sm font-semibold">{record.data.team}</dd></div>}
                {record.data.country && <div className="rounded-xl border border-[#e1ddd3] bg-white p-3"><dt className="text-[10px] font-bold tracking-[0.15em] text-[#727873] uppercase">Country</dt><dd className="mt-1 text-sm font-semibold">{record.data.country}</dd></div>}
              </dl>
              {record.data.description && <p className="text-sm leading-6 text-[#555e58]">{record.data.description}</p>}
              <div className="mt-auto flex flex-wrap gap-2 border-t border-[#e1ddd3] pt-4">
                <Button type="button" onClick={() => onEdit(record)} className="cursor-pointer rounded-full bg-[#171a19] text-white hover:bg-[#303635]">Edit profile</Button>
                <Button type="button" variant="outline" onClick={() => onDelete(record)} className="cursor-pointer rounded-full border-[#d9d5cb] bg-white text-[#7b3025] hover:bg-rose-50">Delete</Button>
              </div>
            </div>
          </div>
        </DialogContent>
      )}
    </Dialog>
  );
}
