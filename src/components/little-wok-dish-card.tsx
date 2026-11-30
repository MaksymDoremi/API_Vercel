"use client";

import Image from "next/image";
import { Flame, Leaf, Minus, Plus, Trash2, Utensils } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { formatKronor, type LittleWokDish } from "@/lib/little-wok";

interface LittleWokDishCardProps {
  dish: LittleWokDish;
  onAdd: (dish: LittleWokDish) => void;
  onEdit: (dish: LittleWokDish) => void;
  onDelete: (dish: LittleWokDish) => void;
}

export function LittleWokDishCard({ dish, onAdd, onEdit, onDelete }: LittleWokDishCardProps) {
  return (
    <article className="group flex h-full flex-col overflow-hidden rounded-[1.65rem] border border-[#e8ded0] bg-white shadow-[0_8px_28px_rgba(70,44,24,0.045)] transition duration-300 hover:-translate-y-1 hover:shadow-[0_16px_38px_rgba(70,44,24,0.11)]">
      <div className="relative aspect-[1.55] overflow-hidden bg-[#eee2d1]">
        <Image
          src={dish.data.imageUrl}
          alt={dish.data.name}
          fill
          sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          className="object-cover transition duration-500 group-hover:scale-[1.04]"
        />
        <div className="absolute left-4 top-4 flex flex-wrap gap-2">
          <Badge className="border-0 bg-[#fff9f0]/95 text-[#41362c] shadow-sm hover:bg-[#fff9f0]">{dish.data.category}</Badge>
          {dish.data.vegetarian && <Badge className="border-0 bg-[#e7f0dd] text-[#41613b] hover:bg-[#e7f0dd]"><Leaf aria-hidden="true" data-icon="inline-start" />Veggie</Badge>}
          {dish.data.spiceLevel > 0 && <Badge className="border-0 bg-[#fff0e8] text-[#a8422d] hover:bg-[#fff0e8]"><Flame aria-hidden="true" data-icon="inline-start" />{dish.data.spiceLevel > 2 ? "Extra hot" : dish.data.spiceLevel > 1 ? "A little kick" : "Mild"}</Badge>}
        </div>
        <div className="absolute bottom-3 right-3 flex gap-1.5 opacity-100 transition sm:opacity-0 sm:group-hover:opacity-100 sm:focus-within:opacity-100">
          <Button type="button" size="icon-sm" variant="secondary" aria-label={`Edit ${dish.data.name}`} onClick={() => onEdit(dish)} className="size-8 rounded-full bg-white/95 text-[#302a25] shadow-sm hover:bg-white"><Utensils aria-hidden="true" /></Button>
          <Button type="button" size="icon-sm" variant="secondary" aria-label={`Delete ${dish.data.name}`} onClick={() => onDelete(dish)} className="size-8 rounded-full bg-white/95 text-[#9c3828] shadow-sm hover:bg-white"><Trash2 aria-hidden="true" /></Button>
        </div>
      </div>
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <h3 className="font-heading text-xl font-semibold leading-tight tracking-[-0.035em] text-[#302a25]">{dish.data.name}</h3>
          <span className="shrink-0 text-sm font-semibold text-[#b43c28]">{formatKronor(dish.data.price)}</span>
        </div>
        <p className="mt-3 flex-1 text-sm leading-6 text-[#72665b]">{dish.data.description}</p>
        <Button type="button" onClick={() => onAdd(dish)} className="mt-5 h-11 w-full rounded-full bg-[#b73c29] text-white shadow-sm hover:bg-[#9f3020]">
          <Plus aria-hidden="true" data-icon="inline-start" />Add to bag
        </Button>
      </div>
    </article>
  );
}

export function CartQuantityControl({ quantity, onDecrease, onIncrease }: { quantity: number; onDecrease: () => void; onIncrease: () => void }) {
  return (
    <div role="group" className="inline-flex items-center gap-1 rounded-full border border-[#e8ded0] bg-[#faf6ef] p-1" aria-label={`Quantity ${quantity}`}>
      <Button type="button" size="icon-sm" variant="ghost" aria-label="Remove one" onClick={onDecrease} className="size-7 rounded-full text-[#51463c] hover:bg-white"><Minus aria-hidden="true" /></Button>
      <span className="min-w-5 text-center text-sm font-semibold tabular-nums text-[#302a25]">{quantity}</span>
      <Button type="button" size="icon-sm" variant="ghost" aria-label="Add one" onClick={onIncrease} className="size-7 rounded-full text-[#51463c] hover:bg-white"><Plus aria-hidden="true" /></Button>
    </div>
  );
}
