"use client";

import type { FormEvent } from "react";
import { KeyRound } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";

interface PaddockKeyDialogProps {
  open: boolean;
  value: string;
  error: string;
  busy: boolean;
  onOpenChange: (open: boolean) => void;
  onValueChange: (value: string) => void;
  onSubmit: () => void;
}

export function PaddockKeyDialog({ open, value, error, busy, onOpenChange, onValueChange, onSubmit }: PaddockKeyDialogProps) {
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSubmit();
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="border-[#d9d5cb] bg-[#f7f5ef] text-[#171a19] sm:max-w-md">
        <DialogHeader>
          <div className="mb-1 flex size-10 items-center justify-center rounded-xl bg-[#f2d47f] text-[#171a19]"><KeyRound aria-hidden="true" className="size-5" /></div>
          <DialogTitle className="text-[#171a19]">Write to the shared API</DialogTitle>
          <DialogDescription className="text-[#69716c]">Enter the classroom write key provided by your teacher. It stays in this browser session and is never added to a record.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex flex-col gap-4">
          <FieldGroup>
            <Field>
              <FieldLabel htmlFor="paddock-api-key">Classroom API key</FieldLabel>
              <Input id="paddock-api-key" type="password" autoComplete="new-password" value={value} onChange={(event) => onValueChange(event.target.value)} className="h-11 border-[#d9d5cb] bg-white text-[#171a19] placeholder:text-[#8a908a]" placeholder="Enter the teacher-provided key" aria-invalid={Boolean(error)} required />
            </Field>
          </FieldGroup>
          {error && <p role="alert" className="text-sm text-rose-800">{error}</p>}
          <DialogFooter className="border-[#e6e2d8] bg-[#efede6]">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="cursor-pointer border-[#d9d5cb] bg-white text-[#171a19]">Cancel</Button>
            <Button type="submit" disabled={busy} className="cursor-pointer bg-[#171a19] text-white hover:bg-[#303635]">{busy ? "Checking…" : "Continue"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
