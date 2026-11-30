"use client";

import { useEffect, useRef } from "react";

type MediaFileInputProps = {
  name?: string;
  disabled?: boolean;
  onFile?: (file: File) => void;
};

export function MediaFileInput({ name = "file", disabled, onFile }: MediaFileInputProps) {
  const ref = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.setAttribute("accept", "*/*");
    el.removeAttribute("capture");
    el.removeAttribute("webkitcapture");
    el.removeAttribute("accept-charset");
  }, []);

  return (
    <input
      ref={ref}
      name={name}
      type="file"
      accept="*/*"
      disabled={disabled}
      className="mt-1 block min-h-12 w-full min-w-0 text-sm font-semibold"
      onClick={(event) => {
        event.currentTarget.value = "";
      }}
      onChange={(event) => {
        const file = event.target.files?.[0];
        if (!file || !onFile) return;
        onFile(file);
        event.target.value = "";
      }}
    />
  );
}
