"use client";

import type { FormEvent } from "react";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

interface LittleWokKeyDialogProps {
  open: boolean;
  value: string;
  error: string;
  busy: boolean;
  onOpenChange: (open: boolean) => void;
  onValueChange: (value: string) => void;
  onSubmit: () => void;
}

export function LittleWokKeyDialog({ open, value, error, busy, onOpenChange, onValueChange, onSubmit }: LittleWokKeyDialogProps) {
  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-[#e8ded0] bg-[#fffaf2] text-[#302a25] sm:max-w-md">
        <DialogHeader>
          <div className="mb-1 flex size-10 items-center justify-center rounded-xl bg-[#f8dfcb] text-[#9f3020]"><KeyRound aria-hidden="true" className="size-5" /></div>
          <DialogTitle className="text-[#302a25]">Unlock the kitchen</DialogTitle>
          <DialogDescription className="text-[#766a5e]">Enter the classroom write key to change Vojta&apos;s menu or save a fictional order. It stays in this browser tab&apos;s session storage after you enter it.</DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="little-wok-classroom-key">Classroom write key</FieldLabel>
              <Input id="little-wok-classroom-key" type="password" autoComplete="new-password" value={value} onChange={(event) => onValueChange(event.target.value)} placeholder="Enter the key from your teacher" aria-invalid={Boolean(error)} required className="border-[#e4d8c8] bg-white text-[#302a25]" />
            </Field>
          </FieldGroup>
          {error && <p role="alert" className="text-sm text-[#a83223]">{error}</p>}
          <DialogFooter className="border-[#e8ded0] bg-[#f6efe4]">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="border-[#ded1c0] text-[#51463c] hover:bg-white">Not now</Button>
            <Button type="submit" disabled={busy} className="rounded-full bg-[#b73c29] px-5 text-white hover:bg-[#9f3020]">{busy ? "Checking…" : "Continue"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
