"use client";

import Image from "next/image";
import { ShoppingBag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { CartQuantityControl } from "@/components/little-wok-dish-card";
import { formatKronor, type CartLine } from "@/lib/little-wok";

interface LittleWokCartDialogProps {
  open: boolean;
  lines: CartLine[];
  busy: boolean;
  onOpenChange: (open: boolean) => void;
  onChangeQuantity: (id: string, quantity: number) => void;
  onCheckout: () => void;
}

export function LittleWokCartDialog({ open, lines, busy, onOpenChange, onChangeQuantity, onCheckout }: LittleWokCartDialogProps) {
  const total = lines.reduce((sum, line) => sum + line.price * line.quantity, 0);
  const itemCount = lines.reduce((sum, line) => sum + line.quantity, 0);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto border-[#e8ded0] bg-[#fffaf2] text-[#302a25] sm:max-w-lg">
        <DialogHeader>
          <div className="mb-1 flex size-10 items-center justify-center rounded-xl bg-[#f8dfcb] text-[#9f3020]"><ShoppingBag aria-hidden="true" className="size-5" /></div>
          <DialogTitle className="text-2xl font-semibold tracking-[-0.04em] text-[#302a25]">Your little bag</DialogTitle>
          <DialogDescription className="text-[#766a5e]">A classroom order is just for fun — no payment or personal details.</DialogDescription>
        </DialogHeader>
        {lines.length ? (
          <div className="flex flex-col divide-y divide-[#eee3d5]">
            {lines.map((line) => (
              <div key={line.id} className="flex items-center gap-3 py-4 first:pt-1">
                <div className="relative size-16 shrink-0 overflow-hidden rounded-xl bg-[#eee2d1]">
                  <Image src={line.imageUrl} alt="" fill sizes="64px" className="object-cover" />
                </div>
                <div className="min-w-0 flex-1">
                  <p className="truncate text-sm font-semibold text-[#302a25]">{line.name}</p>
                  <p className="mt-1 text-sm text-[#766a5e]">{formatKronor(line.price)}</p>
                </div>
                <CartQuantityControl quantity={line.quantity} onDecrease={() => onChangeQuantity(line.id, line.quantity - 1)} onIncrease={() => onChangeQuantity(line.id, line.quantity + 1)} />
                <Button type="button" size="icon-sm" variant="ghost" aria-label={`Remove ${line.name} from bag`} onClick={() => onChangeQuantity(line.id, 0)} className="size-8 shrink-0 rounded-full text-[#9c3828] hover:bg-[#f8e8df]"><Trash2 aria-hidden="true" /></Button>
              </div>
            ))}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#e5d8c7] bg-white/70 px-5 py-9 text-center">
            <ShoppingBag aria-hidden="true" className="mx-auto size-7 text-[#b9a895]" />
            <p className="mt-3 font-semibold text-[#51463c]">Your bag is waiting for something good.</p>
            <p className="mt-1 text-sm text-[#817466]">Add a dish from the menu to get started.</p>
          </div>
        )}
        <DialogFooter className="-mx-4 -mb-4 border-[#e8ded0] bg-[#f6efe4] sm:items-center sm:justify-between">
          <div className="flex items-center justify-between gap-4 text-sm sm:flex-col sm:items-start sm:gap-0">
            <span className="text-[#766a5e]">{itemCount} {itemCount === 1 ? "dish" : "dishes"}</span>
            <span className="text-base font-semibold text-[#302a25]">{formatKronor(total)}</span>
          </div>
          <Button type="button" onClick={onCheckout} disabled={!lines.length || busy} className="h-10 rounded-full bg-[#b73c29] px-5 text-white hover:bg-[#9f3020]">{busy ? "Sending…" : "Place pretend order"}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
