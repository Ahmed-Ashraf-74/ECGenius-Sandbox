import type { FormEvent } from "react";
import { Pin, Trash2 } from "lucide-react";
import Button from "../common/Button";
import type { EcgLeadName } from "../../types/ecg.types";

export interface LeadAnnotationItem {
  id: string;
  note: string;
}

interface LeadAnnotationDrawerProps {
  selectedLead: EcgLeadName;
  notes: LeadAnnotationItem[];
  newMarkerNote: string;
  onNoteInputChange: (val: string) => void;
  onAddAnnotation: (e: FormEvent) => void;
  onRemoveAnnotation: (lead: EcgLeadName, id: string) => void;
}

export default function LeadAnnotationDrawer({
  selectedLead,
  notes,
  newMarkerNote,
  onNoteInputChange,
  onAddAnnotation,
  onRemoveAnnotation,
}: LeadAnnotationDrawerProps) {
  return (
    <div className="rounded-3xl bg-white border border-slate-200/80 p-6 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <h3 className="text-sm font-extrabold text-[var(--color-brand-navy)] flex items-center gap-2">
          <Pin className="w-4 h-4 text-[var(--color-brand-blue)]" />
          Lead {selectedLead} Pinned Notes ({notes.length})
        </h3>
        <span className="text-[11px] text-slate-400">
          Click any lead card above to switch channel notes
        </span>
      </div>

      <form onSubmit={onAddAnnotation} className="flex gap-2">
        <input
          type="text"
          value={newMarkerNote}
          onChange={(e) => onNoteInputChange(e.target.value)}
          placeholder={`Pin a clinical note specifically on Lead ${selectedLead}...`}
          className="flex-1 px-4 py-2 rounded-full bg-slate-100/80 text-xs text-slate-800 focus:outline-none focus:bg-white focus:border focus:border-[var(--color-brand-blue)]"
        />
        <Button type="submit" variant="primary" size="sm">
          Pin to {selectedLead}
        </Button>
      </form>

      {notes.length === 0 ? (
        <p className="text-xs text-slate-400 italic py-2">
          No pinned annotations on Lead {selectedLead} yet.
        </p>
      ) : (
        <div className="space-y-2">
          {notes.map((pin) => (
            <div
              key={pin.id}
              className="px-4 py-2.5 rounded-2xl bg-[var(--color-surface)] border border-slate-200/80 text-xs flex items-center justify-between gap-3"
            >
              <span>
                <strong className="text-[var(--color-brand-blue)]">[{selectedLead}]</strong>{" "}
                {pin.note}
              </span>
              <button
                type="button"
                onClick={() => onRemoveAnnotation(selectedLead, pin.id)}
                title="Remove pin"
                className="p-1.5 rounded-xl text-slate-400 hover:text-[var(--color-brand-pulse)] hover:bg-rose-50 transition cursor-pointer"
              >
                <Trash2 className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
