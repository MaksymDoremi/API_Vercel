"use client";

import type { FormEvent } from "react";
import { KeyRound } from "lucide-react";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

interface VroomKeyDialogProps {
  open: boolean;
  value: string;
  error: string;
  busy: boolean;
  onOpenChange: (open: boolean) => void;
  onValueChange: (value: string) => void;
  onSubmit: () => void;
}

export function VroomKeyDialog({ open, value, error, busy, onOpenChange, onValueChange, onSubmit }: VroomKeyDialogProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent lang="cs" className="border-vroom-line bg-vroom-paper text-vroom-ink sm:max-w-md">
        <DialogHeader>
          <div className="mb-1 flex size-10 items-center justify-center rounded-xl bg-vroom-lime text-vroom-ink"><KeyRound aria-hidden="true" className="size-5" /></div>
          <DialogTitle className="text-vroom-ink">Potvrdit zápis do API</DialogTitle>
          <DialogDescription className="text-vroom-muted">Změny vyžadují classroom write key. Klíč zůstává pouze v session storage tohoto panelu a nikdy se neukládá do inzerátu.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="vroom-api-key">Classroom API key</FieldLabel>
              <Input id="vroom-api-key" type="password" autoComplete="new-password" value={value} onChange={(event) => onValueChange(event.target.value)} className="border-vroom-line bg-white/80 text-vroom-ink placeholder:text-vroom-muted/70" placeholder="Vložte klíč od vyučujícího" aria-invalid={Boolean(error)} required />
            </Field>
          </FieldGroup>
          {error && <p role="alert" className="text-sm text-rose-800">{error}</p>}
          <DialogFooter>
            <Button type="button" variant="outline" className="border-vroom-line text-vroom-ink hover:bg-white" onClick={() => onOpenChange(false)}>Zrušit</Button>
            <Button type="submit" className="bg-vroom-forest text-white hover:bg-vroom-forest/90" disabled={busy}>{busy ? "Ověřuji…" : "Pokračovat"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
