"use client";

import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Field, FieldGroup, FieldLabel } from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { PADDOCK_CATEGORIES, type PaddockKind, type PaddockRecord, type PaddockRecordData } from "@/lib/paddock";

interface PaddockEditorDialogProps {
  open: boolean;
  record: PaddockRecord | null;
  busy: boolean;
  onOpenChange: (open: boolean) => void;
  onSave: (data: PaddockRecordData) => void;
}

export function PaddockEditorDialog({ open, record, busy, onOpenChange, onSave }: PaddockEditorDialogProps) {
  const [kind, setKind] = useState<PaddockKind>(record?.data.recordType ?? "driver");
  const [category, setCategory] = useState<string>(record?.data.category ?? PADDOCK_CATEGORIES[0]);
  const [name, setName] = useState(record?.data.name ?? "");
  const [team, setTeam] = useState(record?.data.team ?? "");
  const [number, setNumber] = useState(record?.data.number ?? "");
  const [country, setCountry] = useState(record?.data.country ?? "");
  const [imageUrl, setImageUrl] = useState(record?.data.imageUrl ?? "");
  const [description, setDescription] = useState(record?.data.description ?? "");

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    onSave({
      ...(record?.data ?? {}),
      recordType: kind,
      category: category.trim(),
      name: name.trim(),
      team: team.trim(),
      number: number.trim(),
      country: country.trim(),
      imageUrl: imageUrl.trim(),
      description: description.trim(),
      teamColor: record?.data.teamColor ?? "",
    });
  }

  const inputClassName = "h-11 border-[#d9d5cb] bg-white text-[#171a19] placeholder:text-[#8a908a] focus-visible:ring-[#e7b43c]/40";

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[min(90vh,760px)] overflow-y-auto border-[#d9d5cb] bg-[#f7f5ef] text-[#171a19] sm:max-w-2xl">
        <DialogHeader>
          <p className="text-[10px] font-bold tracking-[0.22em] text-[#9b7720] uppercase">Shared roster · student-4</p>
          <DialogTitle className="text-2xl font-semibold tracking-tight text-[#171a19]">{record ? "Edit profile" : "Add to the paddock"}</DialogTitle>
          <DialogDescription className="text-[#69716c]">This record is saved to the classroom API and can be seen by everyone viewing this workspace.</DialogDescription>
        </DialogHeader>
        <form onSubmit={submit} className="flex flex-col gap-5">
          <FieldGroup className="!grid gap-4 sm:grid-cols-2">
            <Field>
              <FieldLabel htmlFor="paddock-kind">Profile type</FieldLabel>
              <select id="paddock-kind" value={kind} onChange={(event) => setKind(event.target.value as PaddockKind)} className="h-11 w-full rounded-lg border border-[#d9d5cb] bg-white px-3 text-sm text-[#171a19] outline-none focus-visible:ring-2 focus-visible:ring-[#e7b43c]/50">
                <option value="driver">Driver</option>
                <option value="team">Team</option>
              </select>
            </Field>
            <Field>
              <FieldLabel htmlFor="paddock-category">Series</FieldLabel>
              <select id="paddock-category" value={category} onChange={(event) => setCategory(event.target.value)} className="h-11 w-full rounded-lg border border-[#d9d5cb] bg-white px-3 text-sm text-[#171a19] outline-none focus-visible:ring-2 focus-visible:ring-[#e7b43c]/50">
                {PADDOCK_CATEGORIES.map((item) => <option key={item} value={item}>{item}</option>)}
              </select>
            </Field>
            <Field className="sm:col-span-2">
              <FieldLabel htmlFor="paddock-name">Name</FieldLabel>
              <Input id="paddock-name" required maxLength={100} value={name} onChange={(event) => setName(event.target.value)} className={inputClassName} placeholder={kind === "team" ? "e.g. Scuderia Ferrari" : "e.g. Max Verstappen"} />
            </Field>
            {kind === "driver" && (
              <Field>
                <FieldLabel htmlFor="paddock-team">Team</FieldLabel>
                <Input id="paddock-team" maxLength={100} value={team} onChange={(event) => setTeam(event.target.value)} className={inputClassName} placeholder="Team name" />
              </Field>
            )}
            <Field>
              <FieldLabel htmlFor="paddock-number">Number</FieldLabel>
              <Input id="paddock-number" maxLength={8} value={number} onChange={(event) => setNumber(event.target.value)} className={inputClassName} placeholder="e.g. 1" />
            </Field>
            <Field>
              <FieldLabel htmlFor="paddock-country">Country</FieldLabel>
              <Input id="paddock-country" maxLength={80} value={country} onChange={(event) => setCountry(event.target.value)} className={inputClassName} placeholder="e.g. Netherlands" />
            </Field>
            <Field className="sm:col-span-2">
              <FieldLabel htmlFor="paddock-image">Image URL</FieldLabel>
              <Input id="paddock-image" type="url" maxLength={1500} value={imageUrl} onChange={(event) => setImageUrl(event.target.value)} className={inputClassName} placeholder="https://…" />
            </Field>
            <Field className="sm:col-span-2">
              <FieldLabel htmlFor="paddock-description">Short introduction</FieldLabel>
              <Textarea id="paddock-description" maxLength={1200} value={description} onChange={(event) => setDescription(event.target.value)} className="min-h-24 border-[#d9d5cb] bg-white text-[#171a19] placeholder:text-[#8a908a] focus-visible:ring-[#e7b43c]/40" placeholder="A few words about this driver or team" />
            </Field>
          </FieldGroup>
          <p className="text-xs leading-5 text-[#737a75]">The API accepts up to 100 records per workspace and an 8 KB JSON body per record.</p>
          <DialogFooter className="border-[#e6e2d8] bg-[#efede6]">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} className="cursor-pointer border-[#d9d5cb] bg-white text-[#171a19] hover:bg-[#f8f6f0]">Cancel</Button>
            <Button type="submit" disabled={busy} className="cursor-pointer bg-[#171a19] text-white hover:bg-[#303635]">{busy ? "Saving…" : record ? "Save changes" : "Add profile"}</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
