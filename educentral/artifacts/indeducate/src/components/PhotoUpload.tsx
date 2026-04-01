import { useRef } from "react";
import { Camera, X } from "lucide-react";

interface PhotoUploadProps {
  value: string;
  onChange: (base64: string) => void;
  size?: number;
  initials?: string;
  className?: string;
}

export function PhotoUpload({ value, onChange, size = 88, initials = "?", className = "" }: PhotoUploadProps) {
  const fileRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const img = new Image();
      img.onload = () => {
        const MAX = 400;
        const scale = Math.min(1, MAX / Math.max(img.width, img.height));
        const w = Math.round(img.width * scale);
        const h = Math.round(img.height * scale);
        const canvas = document.createElement("canvas");
        canvas.width = w;
        canvas.height = h;
        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(img, 0, 0, w, h);
        onChange(canvas.toDataURL("image/jpeg", 0.75));
      };
      img.src = e.target?.result as string;
    };
    reader.readAsDataURL(file);
  };

  return (
    <div className={`flex flex-col items-center gap-1.5 ${className}`}>
      <div
        className="relative cursor-pointer group shrink-0"
        style={{ width: size, height: size }}
        onClick={() => fileRef.current?.click()}
      >
        {value ? (
          <img
            src={value}
            alt="Photo"
            className="w-full h-full rounded-full object-cover border-[3px] border-white shadow-md ring-2 ring-slate-200"
          />
        ) : (
          <div
            className="w-full h-full rounded-full bg-indigo-100 text-[#0d1b3e] flex items-center justify-center font-black border-[3px] border-white shadow-md ring-2 ring-slate-200 select-none"
            style={{ fontSize: size * 0.32 }}
          >
            {initials.toUpperCase().slice(0, 2)}
          </div>
        )}

        {/* Hover overlay */}
        <div className="absolute inset-0 rounded-full bg-black/45 opacity-0 group-hover:opacity-100 flex flex-col items-center justify-center transition-opacity gap-0.5">
          <Camera className="text-white" style={{ width: size * 0.26, height: size * 0.26 }} />
          <span className="text-white font-semibold" style={{ fontSize: size * 0.13 }}>
            {value ? "Change" : "Upload"}
          </span>
        </div>

        {/* Remove button */}
        {value && (
          <button
            type="button"
            onClick={(e) => { e.stopPropagation(); onChange(""); }}
            className="absolute -top-0.5 -right-0.5 w-5 h-5 rounded-full bg-red-500 hover:bg-red-600 text-white flex items-center justify-center shadow transition-colors z-10"
          >
            <X className="w-3 h-3" />
          </button>
        )}
      </div>

      <p className="text-[11px] text-slate-400">
        {value ? "Click to change photo" : "Click to add photo"}
      </p>

      <input
        ref={fileRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={(e) => {
          const f = e.target.files?.[0];
          if (f) handleFile(f);
          e.target.value = "";
        }}
      />
    </div>
  );
}
