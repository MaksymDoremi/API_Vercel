"use client";

import { useState, type FormEvent } from "react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import type { CarRecord, PriceOffer } from "@/lib/vroom";
import { formatPrice } from "@/lib/vroom";

interface VroomOfferDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  record: CarRecord | null;
  busy: boolean;
  onSubmit: (offer: PriceOffer) => void;
}

export function VroomOfferDialog({ open, onOpenChange, record, busy, onSubmit }: VroomOfferDialogProps) {
  const [price, setPrice] = useState("");
  const [from, setFrom] = useState("Návštěvník");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const amount = Number(price);
    if (!Number.isInteger(amount) || amount < 1) {
      setError("Nabídka musí být celé číslo vyšší než nula.");
      return;
    }
    if (!from.trim() || !message.trim()) {
      setError("Doplňte své jméno a krátkou zprávu.");
      return;
    }
    onSubmit({ price: amount, message: message.trim(), createdAt: new Date().toISOString(), from: from.trim() });
  }

  const fieldClass = "border-vroom-line bg-white/80 text-vroom-ink placeholder:text-vroom-muted/70 focus-visible:ring-vroom-forest/30";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent lang="cs" className="max-h-[90vh] overflow-y-auto border-vroom-line bg-vroom-paper text-vroom-ink sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="text-vroom-ink">Cenová nabídka</DialogTitle>
          <DialogDescription className="text-vroom-muted">{record ? `${record.data.make} ${record.data.model} · nabídková cena ${formatPrice(record.data.price)}` : "Prohlédněte si nabídky k tomuto autu."}</DialogDescription>
        </DialogHeader>

        {record && record.data.offers.length > 0 ? (
          <ul aria-label="Dosavadní cenové nabídky" className="flex max-h-52 flex-col gap-2 overflow-y-auto">
            {[...record.data.offers].reverse().map((offer, index) => (
              <li key={`${offer.createdAt}-${index}`} className="rounded-xl border border-vroom-line bg-white/70 p-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-vroom-forest">{formatPrice(offer.price)}</span>
                  <span className="text-xs text-vroom-muted">{offer.from}</span>
                </div>
                <p className="mt-1 text-sm text-vroom-ink">{offer.message}</p>
              </li>
            ))}
          </ul>
        ) : (
          <p className="rounded-xl border border-dashed border-vroom-line px-4 py-5 text-center text-sm text-vroom-muted">Zatím tu není žádná nabídka. Buďte první.</p>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4 border-t border-vroom-line pt-4">
          <p className="text-sm font-semibold text-vroom-ink">Přidat vlastní nabídku</p>
          <FieldGroup className="grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="vroom-offer-price">Nabídka (Kč)</FieldLabel>
              <Input id="vroom-offer-price" type="number" inputMode="numeric" min="1" step="1" value={price} onChange={(event) => setPrice(event.target.value)} className={fieldClass} required />
            </Field>
            <Field>
              <FieldLabel htmlFor="vroom-offer-from">Vaše jméno</FieldLabel>
              <Input id="vroom-offer-from" maxLength={60} value={from} onChange={(event) => setFrom(event.target.value)} className={fieldClass} required />
            </Field>
            <Field className="sm:col-span-2">
              <FieldLabel htmlFor="vroom-offer-message">Zpráva</FieldLabel>
              <Textarea id="vroom-offer-message" maxLength={300} rows={3} value={message} onChange={(event) => setMessage(event.target.value)} className={`${fieldClass} min-h-20 resize-y`} placeholder="Napište prodejci krátký vzkaz…" required />
            </Field>
          </FieldGroup>
          {error && <p role="alert" className="text-sm text-rose-800">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" className="border-vroom-line text-vroom-ink hover:bg-white" onClick={() => onOpenChange(false)}>Zavřít</Button>
            <Button type="submit" className="bg-vroom-forest text-white hover:bg-vroom-forest/90" disabled={busy}>{busy ? "Odesílám…" : "Odeslat nabídku"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
