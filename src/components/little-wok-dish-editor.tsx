"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { DISH_IMAGES, type DishData, type LittleWokDish } from "@/lib/little-wok";

interface LittleWokDishEditorProps {
  open: boolean;
  dish: LittleWokDish | null;
  busy: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: DishData) => void;
}

interface DishForm {
  name: string;
  description: string;
  price: string;
  category: string;
  imageUrl: string;
  vegetarian: boolean;
  spiceLevel: string;
}

const emptyForm: DishForm = {
  name: "",
  description: "",
  price: "",
  category: "From the wok",
  imageUrl: DISH_IMAGES[0].src,
  vegetarian: false,
  spiceLevel: "0",
};

export function LittleWokDishEditor({ open, dish, busy, onOpenChange, onSubmit }: LittleWokDishEditorProps) {
  const [form, setForm] = useState<DishForm>(() => dish ? {
    name: dish.data.name,
    description: dish.data.description,
    price: String(dish.data.price),
    category: dish.data.category,
    imageUrl: dish.data.imageUrl,
    vegetarian: dish.data.vegetarian,
    spiceLevel: String(dish.data.spiceLevel),
  } : emptyForm);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const price = Number(form.price);
    if (!Number.isFinite(price) || price <= 0 || price > 100000) return;
    onSubmit({
      ...dish?.data,
      recordType: "dish",
      name: form.name.trim(),
      description: form.description.trim(),
      price,
      category: form.category.trim(),
      imageUrl: form.imageUrl,
      vegetarian: form.vegetarian,
      spiceLevel: Number(form.spiceLevel),
    });
  }

  function update<K extends keyof DishForm>(key: K, value: DishForm[K]) {
    setForm((current) => ({ ...current, [key]: value }));
  }

  const parsedPrice = Number(form.price);
  const priceInvalid = form.price !== "" && (!Number.isFinite(parsedPrice) || parsedPrice <= 0 || parsedPrice > 100000);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90dvh] overflow-y-auto border-[#e8ded0] bg-[#fffaf2] text-[#302a25] sm:max-w-xl">
        <DialogHeader>
          <p className="text-[11px] font-bold tracking-[0.22em] text-[#b43c28] uppercase">Little Wok · student-3</p>
          <DialogTitle className="text-2xl font-semibold tracking-[-0.04em] text-[#302a25]">{dish ? "Edit this dish" : "Add a dish to the menu"}</DialogTitle>
          <DialogDescription className="text-[#766a5e]">Menu changes are saved to Vojta&apos;s shared Connected World workspace.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <FieldGroup className="gap-4">
            <Field>
              <FieldLabel htmlFor="wok-dish-name">Dish name</FieldLabel>
              <Input id="wok-dish-name" value={form.name} onChange={(event) => update("name", event.target.value)} maxLength={80} required placeholder="e.g. Chili garlic noodles" className="border-[#e4d8c8] bg-white text-[#302a25]" />
            </Field>
            <Field>
              <FieldLabel htmlFor="wok-dish-description">Short description</FieldLabel>
              <Textarea id="wok-dish-description" value={form.description} onChange={(event) => update("description", event.target.value)} maxLength={240} required rows={3} placeholder="What makes this dish special?" className="resize-y border-[#e4d8c8] bg-white text-[#302a25]" />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="wok-dish-price">Price (Kč)</FieldLabel>
                <Input id="wok-dish-price" type="number" min="1" max="100000" step="1" value={form.price} onChange={(event) => update("price", event.target.value)} required aria-invalid={priceInvalid} className="border-[#e4d8c8] bg-white text-[#302a25]" />
                {priceInvalid && <p className="text-sm text-[#a83223]">Enter a whole price between 1 and 100,000 Kč.</p>}
              </Field>
              <Field>
                <FieldLabel htmlFor="wok-dish-category">Menu section</FieldLabel>
                <Input id="wok-dish-category" value={form.category} onChange={(event) => update("category", event.target.value)} maxLength={40} required className="border-[#e4d8c8] bg-white text-[#302a25]" />
              </Field>
            </div>
            <Field>
              <FieldLabel htmlFor="wok-dish-image">Dish photo</FieldLabel>
              <select id="wok-dish-image" value={form.imageUrl} onChange={(event) => update("imageUrl", event.target.value)} className="h-10 w-full rounded-md border border-[#e4d8c8] bg-white px-3 text-sm text-[#302a25] outline-none focus-visible:ring-2 focus-visible:ring-[#b43c28]/30">
                {DISH_IMAGES.map((image) => <option key={image.src} value={image.src}>{image.label}</option>)}
              </select>
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field>
                <FieldLabel htmlFor="wok-dish-spice">Spice level</FieldLabel>
                <select id="wok-dish-spice" value={form.spiceLevel} onChange={(event) => update("spiceLevel", event.target.value)} className="h-10 w-full rounded-md border border-[#e4d8c8] bg-white px-3 text-sm text-[#302a25] outline-none focus-visible:ring-2 focus-visible:ring-[#b43c28]/30">
                  <option value="0">No heat</option>
                  <option value="1">Mild</option>
                  <option value="2">A little kick</option>
                  <option value="3">Extra hot</option>
                </select>
              </Field>
              <label className="flex min-h-10 items-center gap-3 self-end rounded-xl border border-[#e4d8c8] bg-white px-3 py-2 text-sm font-medium text-[#51463c]">
                <input type="checkbox" checked={form.vegetarian} onChange={(event) => update("vegetarian", event.target.checked)} className="size-4 accent-[#567448]" />
                Vegetarian
              </label>
            </div>
          </FieldGroup>
          <DialogFooter className="-mx-4 -mb-4 border-[#e8ded0] bg-[#f6efe4]">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="border-[#ded1c0] text-[#51463c] hover:bg-white">Cancel</Button>
            <Button type="submit" disabled={busy || priceInvalid} className="rounded-full bg-[#b73c29] px-5 text-white hover:bg-[#9f3020]">{busy ? "Saving…" : dish ? "Save changes" : "Save dish"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
