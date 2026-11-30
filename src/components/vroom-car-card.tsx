/* eslint-disable @next/next/no-img-element -- Listing photos accept arbitrary user-provided URLs. */
import { ArrowUpRight, Gauge, Fuel, Pencil, Tag, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { CarRecord } from "@/lib/vroom";
import { damageLabels, formatMileage, formatPrice, safeImageUrl } from "@/lib/vroom";

interface VroomCarCardProps {
  record: CarRecord;
  onEdit: (record: CarRecord) => void;
  onDelete: (record: CarRecord) => void;
  onOffer: (record: CarRecord) => void;
}

export function VroomCarCard({ record, onEdit, onDelete, onOffer }: VroomCarCardProps) {
  const { data } = record;
  const imageUrl = safeImageUrl(data.imageUrl);

  return (
    <article className="group overflow-hidden rounded-[1.65rem] border border-vroom-line bg-white/85 shadow-[0_12px_42px_rgba(23,26,21,0.045)] transition-transform duration-300 hover:-translate-y-1">
      <div className="relative aspect-[1.56] overflow-hidden bg-vroom-forest/10">
        {imageUrl ? (
          <img
            src={imageUrl}
            alt={`${data.make} ${data.model}`}
            loading="lazy"
            referrerPolicy="no-referrer"
            className="size-full object-cover transition-transform duration-700 group-hover:scale-[1.035]"
          />
        ) : (
          <div className="flex size-full items-center justify-center bg-[radial-gradient(circle_at_70%_30%,rgba(214,242,110,0.38),transparent_25%),linear-gradient(135deg,#e9e8df,#d5ded3)]">
            <span className="rounded-full border border-vroom-ink/10 bg-white/75 px-4 py-2 text-xs font-medium text-vroom-muted">Fotografie není k dispozici</span>
          </div>
        )}
        <div className="absolute inset-x-4 top-4 flex items-start justify-between gap-3">
          <span className="rounded-full bg-vroom-ink px-3 py-1.5 text-xs font-semibold text-white">{data.year}</span>
          <span className="max-w-[58%] rounded-full border border-white/55 bg-white/90 px-3 py-1.5 text-right text-[11px] font-semibold text-vroom-ink backdrop-blur-sm">{damageLabels[data.damage]}</span>
        </div>
      </div>

      <div className="p-5 sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold tracking-[0.18em] text-vroom-muted uppercase">{data.make}</p>
            <h3 className="mt-1 truncate text-xl font-semibold tracking-[-0.035em] text-vroom-ink">{data.model}</h3>
          </div>
          <p className="shrink-0 text-right text-lg font-bold tracking-tight text-vroom-forest">{formatPrice(data.price)}</p>
        </div>

        <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-vroom-line pt-4 text-xs text-vroom-muted">
          <span className="inline-flex items-center gap-1.5"><Gauge aria-hidden="true" className="size-3.5" />{formatMileage(data.mileage)}</span>
          <span className="inline-flex items-center gap-1.5"><Fuel aria-hidden="true" className="size-3.5" />{data.fuel || "Palivo neuvedeno"}</span>
        </div>
        {data.description && <p className="mt-4 line-clamp-2 min-h-10 text-sm leading-5 text-vroom-muted">{data.description}</p>}

        <div className="mt-5 flex flex-wrap items-center justify-between gap-2">
          <Button variant="outline" size="sm" className="rounded-full border-vroom-line bg-transparent text-vroom-ink hover:bg-vroom-paper" onClick={() => onOffer(record)}>
            <Tag data-icon="inline-start" />{data.offers.length === 0 ? "Nabídnout cenu" : `Nabídky (${data.offers.length})`}
          </Button>
          <div className="flex items-center gap-1">
            <Button variant="ghost" size="icon" aria-label={`Upravit ${data.make} ${data.model}`} className="rounded-full text-vroom-muted hover:bg-vroom-paper hover:text-vroom-ink" onClick={() => onEdit(record)}>
              <Pencil />
            </Button>
            <Button variant="ghost" size="icon" aria-label={`Smazat ${data.make} ${data.model}`} className="rounded-full text-vroom-muted hover:bg-rose-50 hover:text-rose-700" onClick={() => onDelete(record)}>
              <Trash2 />
            </Button>
          </div>
        </div>
        {data.offers.length > 0 && (
          <p className="mt-3 flex items-center gap-1 text-xs text-vroom-muted">
            Poslední nabídka {formatPrice(data.offers[data.offers.length - 1].price)}
            <ArrowUpRight aria-hidden="true" className="size-3" />
          </p>
        )}
      </div>
    </article>
  );
}
