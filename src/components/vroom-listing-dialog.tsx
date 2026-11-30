"use client";

import { useState, type FormEvent } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Field, FieldDescription, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { CarRecord, CarRecordData, DamageLevel } from "@/lib/vroom";
import { safeImageUrl } from "@/lib/vroom";

interface ListingDraft {
  make: string;
  model: string;
  price: string;
  year: string;
  damage: DamageLevel;
  mileage: string;
  fuel: string;
  imageUrl: string;
  description: string;
}

interface VroomListingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialRecord: CarRecord | null;
  busy: boolean;
  error: string;
  onSubmit: (data: CarRecordData) => void;
}

function createDraft(record: CarRecord | null): ListingDraft {
  if (!record) {
    return { make: "", model: "", price: "", year: "", damage: "none", mileage: "", fuel: "", imageUrl: "", description: "" };
  }
  return {
    make: record.data.make,
    model: record.data.model,
    price: String(record.data.price),
    year: String(record.data.year),
    damage: record.data.damage,
    mileage: record.data.mileage === null ? "" : String(record.data.mileage),
    fuel: record.data.fuel,
    imageUrl: record.data.imageUrl,
    description: record.data.description,
  };
}

export function VroomListingDialog({ open, onOpenChange, initialRecord, busy, error, onSubmit }: VroomListingDialogProps) {
  const [draft, setDraft] = useState<ListingDraft>(() => createDraft(initialRecord));
  const [validationError, setValidationError] = useState("");

  function update<K extends keyof ListingDraft>(key: K, value: ListingDraft[K]) {
    setDraft((current) => ({ ...current, [key]: value }));
  }

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setValidationError("");
    const price = Number(draft.price);
    const year = Number(draft.year);
    const mileage = draft.mileage.trim() === "" ? null : Number(draft.mileage);
    const imageUrl = draft.imageUrl.trim();

    if (!draft.make.trim() || !draft.model.trim() || !draft.fuel.trim()) {
      setValidationError("Doplňte značku, model a palivo.");
      return;
    }
    if (!Number.isInteger(price) || price < 1) {
      setValidationError("Cena musí být celé číslo vyšší než nula.");
      return;
    }
    if (!Number.isInteger(year) || year < 1950 || year > new Date().getFullYear() + 1) {
      setValidationError("Zadejte platný rok výroby.");
      return;
    }
    if (mileage !== null && (!Number.isInteger(mileage) || mileage < 0)) {
      setValidationError("Nájezd musí být celé kladné číslo, nebo ho nechte prázdný.");
      return;
    }
    if (imageUrl && !safeImageUrl(imageUrl)) {
      setValidationError("Fotografie musí mít platnou adresu začínající http:// nebo https://.");
      return;
    }

    onSubmit({
      make: draft.make.trim(),
      model: draft.model.trim(),
      price,
      year,
      damage: draft.damage,
      mileage,
      fuel: draft.fuel.trim(),
      imageUrl,
      description: draft.description.trim(),
      offers: initialRecord?.data.offers ?? [],
    });
  }

  const fieldClass = "border-vroom-line bg-white/80 text-vroom-ink placeholder:text-vroom-muted/70 focus-visible:ring-vroom-forest/30";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent lang="cs" className="max-h-[92vh] overflow-y-auto border-vroom-line bg-vroom-paper text-vroom-ink sm:max-w-2xl">
        <DialogHeader>
          <DialogTitle className="text-vroom-ink">{initialRecord ? "Upravit inzerát" : "Přidat auto do garáže"}</DialogTitle>
          <DialogDescription className="text-vroom-muted">Vyplňte základní údaje. Inzerát se uloží do sdíleného workspace student-2.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          <FieldGroup className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="vroom-make">Značka</FieldLabel>
              <Input id="vroom-make" autoComplete="off" maxLength={60} value={draft.make} onChange={(event) => update("make", event.target.value)} className={fieldClass} required />
            </Field>
            <Field>
              <FieldLabel htmlFor="vroom-model">Model</FieldLabel>
              <Input id="vroom-model" autoComplete="off" maxLength={80} value={draft.model} onChange={(event) => update("model", event.target.value)} className={fieldClass} required />
            </Field>
            <Field>
              <FieldLabel htmlFor="vroom-price">Cena (Kč)</FieldLabel>
              <Input id="vroom-price" type="number" min="1" step="1" inputMode="numeric" value={draft.price} onChange={(event) => update("price", event.target.value)} className={fieldClass} required />
            </Field>
            <Field>
              <FieldLabel htmlFor="vroom-year">Rok výroby</FieldLabel>
              <Input id="vroom-year" type="number" min="1950" max={new Date().getFullYear() + 1} step="1" inputMode="numeric" value={draft.year} onChange={(event) => update("year", event.target.value)} className={fieldClass} required />
            </Field>
            <Field>
              <FieldLabel htmlFor="vroom-damage">Stav vozu</FieldLabel>
              <select id="vroom-damage" value={draft.damage} onChange={(event) => update("damage", event.target.value as DamageLevel)} className={`h-9 w-full rounded-md border px-3 text-sm shadow-xs outline-none focus-visible:ring-2 focus-visible:ring-vroom-forest/30 ${fieldClass}`}>
                <option value="none">Bez poškození</option>
                <option value="minor">Drobné poškození</option>
                <option value="major">Větší poškození</option>
              </select>
            </Field>
            <Field>
              <FieldLabel htmlFor="vroom-mileage">Nájezd (km)</FieldLabel>
              <Input id="vroom-mileage" type="number" min="0" step="1" inputMode="numeric" value={draft.mileage} onChange={(event) => update("mileage", event.target.value)} className={fieldClass} placeholder="Nechte prázdné, pokud nevíte" />
            </Field>
            <Field>
              <FieldLabel htmlFor="vroom-fuel">Palivo</FieldLabel>
              <Input id="vroom-fuel" autoComplete="off" maxLength={40} value={draft.fuel} onChange={(event) => update("fuel", event.target.value)} className={fieldClass} placeholder="Např. Benzín" required />
            </Field>
            <Field>
              <FieldLabel htmlFor="vroom-image">Adresa fotografie</FieldLabel>
              <Input id="vroom-image" type="url" inputMode="url" value={draft.imageUrl} onChange={(event) => update("imageUrl", event.target.value)} className={fieldClass} placeholder="https://…" />
              <FieldDescription className="text-vroom-muted">Použijte veřejně dostupný obrázek vozu.</FieldDescription>
            </Field>
            <Field className="sm:col-span-2">
              <FieldLabel htmlFor="vroom-description">Popis</FieldLabel>
              <Textarea id="vroom-description" maxLength={1000} rows={4} value={draft.description} onChange={(event) => update("description", event.target.value)} className={`${fieldClass} min-h-24 resize-y`} placeholder="Co dělá tohle auto výjimečným?" />
              <FieldDescription className="text-vroom-muted">Do 1 000 znaků. Nepřidávejte soukromé kontaktní údaje.</FieldDescription>
            </Field>
          </FieldGroup>

          {(validationError || error) && <p role="alert" className="rounded-xl border border-rose-700/15 bg-rose-50 px-4 py-3 text-sm text-rose-800">{validationError || error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" className="border-vroom-line text-vroom-ink hover:bg-white" onClick={() => onOpenChange(false)}>Zrušit</Button>
            <Button type="submit" className="bg-vroom-forest text-white hover:bg-vroom-forest/90" disabled={busy}>{busy ? "Ukládám…" : initialRecord ? "Uložit změny" : "Zveřejnit inzerát"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
