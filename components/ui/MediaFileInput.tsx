"use client";

type MediaFileInputProps = {
  name?: string;
  disabled?: boolean;
  onFile?: (file: File) => void;
};

export function MediaFileInput({ name, disabled, onFile }: MediaFileInputProps) {
  return (
    <input
      name={name}
      type="file"
      accept="*/*"
      disabled={disabled}
      className="mt-1 block min-h-12 w-full min-w-0 text-sm font-semibold"
      onChange={(event) => {
        const file = event.target.files?.[0];
        if (!file || !onFile) return;
        onFile(file);
        event.target.value = "";
      }}
    />
  );
}
