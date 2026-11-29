import { Link } from "react-router-dom";
import {
  ArrowLeft,
  Columns2,
  SlidersHorizontal,
  ZoomIn,
  ZoomOut,
} from "lucide-react";

interface EcgViewerToolbarProps {
  gainScale: number;
  compareBaseline: boolean;
  showXai: boolean;
  onZoomOut: () => void;
  onZoomIn: () => void;
  onToggleBaseline: () => void;
  onToggleXai: () => void;
}

export default function EcgViewerToolbar({
  gainScale,
  compareBaseline,
  showXai,
  onZoomOut,
  onZoomIn,
  onToggleBaseline,
  onToggleXai,
}: EcgViewerToolbarProps) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Link
        to="/doctor/examinations"
        className="inline-flex items-center gap-1.5 text-xs font-bold text-[#052e6e] hover:text-[#0284c7]"
      >
        <ArrowLeft className="w-4 h-4" />
        Back to Examinations
      </Link>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="button"
          onClick={onZoomOut}
          className="px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-[#052e6e] inline-flex items-center gap-1 cursor-pointer"
        >
          <ZoomOut className="w-3.5 h-3.5" />
          Scale -
        </button>
        <span className="text-xs font-mono font-bold text-[#052e6e] px-1">
          {Math.round(gainScale * 10)} mm/mV
        </span>
        <button
          type="button"
          onClick={onZoomIn}
          className="px-3 py-1.5 rounded-full bg-white border border-slate-200 text-xs font-bold text-[#052e6e] inline-flex items-center gap-1 cursor-pointer"
        >
          <ZoomIn className="w-3.5 h-3.5" />
          Scale +
        </button>

        <button
          type="button"
          onClick={onToggleBaseline}
          className={`px-3.5 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
            compareBaseline
              ? "btn-landing-gradient text-white"
              : "bg-white border border-slate-200 text-[#052e6e]"
          }`}
        >
          <Columns2 className="w-3.5 h-3.5" />
          Side-by-Side Baseline
        </button>

        <button
          type="button"
          onClick={onToggleXai}
          className={`px-3.5 py-1.5 rounded-full text-xs font-bold inline-flex items-center gap-1.5 transition cursor-pointer ${
            showXai
              ? "btn-landing-gradient text-white"
              : "bg-white border border-slate-200 text-[#052e6e]"
          }`}
        >
          <SlidersHorizontal className="w-3.5 h-3.5" />
          {showXai ? "XAI Overlay: ON" : "XAI Overlay: OFF"}
        </button>
      </div>
    </div>
  );
}
