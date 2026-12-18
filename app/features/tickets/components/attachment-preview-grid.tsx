import * as React from "react";
import { FileSpreadsheet, FileText, X } from "lucide-react";
import {
  getFileExtension,
  MAX_ATTACHMENTS_PER_UPLOAD,
  validateAttachmentFile,
} from "~/lib/attachment-rules";
import { formatFileSize } from "~/lib/format";

export function truncateFileName(name: string, maxLength = 14): string {
  if (name.length <= maxLength) {
    return name;
  }
  const lastDot = name.lastIndexOf(".");
  if (lastDot <= 0 || lastDot === name.length - 1) {
    return `${name.slice(0, maxLength - 3)}...`;
  }
  const ext = name.slice(lastDot);
  const base = name.slice(0, lastDot);
  const available = Math.max(3, maxLength - ext.length - 3);
  if (base.length <= available) {
    return name;
  }
  return `${base.slice(0, available)}...${ext}`;
}

function getFileVisualMeta(file: File): {
  icon: React.ReactNode;
  badge: string;
  badgeClass: string;
} {
  const ext = getFileExtension(file.name);
  if (file.type === "application/pdf" || ext === ".pdf") {
    return {
      icon: <FileText className="size-7 text-red-500" />,
      badge: "PDF",
      badgeClass: "bg-red-500/10 text-red-600 dark:text-red-400",
    };
  }
  if (
    file.type.includes("spreadsheet") ||
    file.type.includes("excel") ||
    ext === ".xlsx" ||
    ext === ".xls"
  ) {
    return {
      icon: <FileSpreadsheet className="size-7 text-emerald-600" />,
      badge: ext === ".xls" ? "XLS" : "XLSX",
      badgeClass: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    };
  }
  if (
    file.type.includes("wordprocessingml") ||
    file.type.includes("msword") ||
    ext === ".docx" ||
    ext === ".doc"
  ) {
    return {
      icon: <FileText className="size-7 text-blue-600" />,
      badge: ext === ".doc" ? "DOC" : "DOCX",
      badgeClass: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    };
  }
  return {
    icon: <FileText className="size-7 text-slate-500" />,
    badge: ext ? ext.slice(1).toUpperCase() : "TXT",
    badgeClass: "bg-slate-500/10 text-slate-600 dark:text-slate-400",
  };
}

function syncInputFiles(
  input: HTMLInputElement | null,
  files: File[]
): void {
  if (!input) {
    return;
  }
  if (files.length === 0) {
    input.value = "";
    return;
  }
  const dt = new DataTransfer();
  for (const file of files) {
    dt.items.add(file);
  }
  input.files = dt.files;
}

export function useAttachmentSelection() {
  const [selectedFiles, setSelectedFiles] = React.useState<File[]>([]);
  const [fileError, setFileError] = React.useState<string | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  const handleFileChange = React.useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const incoming = Array.from(event.target.files ?? []);
      if (incoming.length === 0) {
        return;
      }

      const next = [...selectedFiles];
      let firstError: string | null = null;

      for (const file of incoming) {
        const isDuplicate = next.some(
          (existing) =>
            existing.name === file.name &&
            existing.size === file.size &&
            existing.lastModified === file.lastModified
        );
        if (isDuplicate) {
          continue;
        }
        const err = validateAttachmentFile(file);
        if (err) {
          if (!firstError) {
            firstError = err;
          }
          continue;
        }
        if (next.length >= MAX_ATTACHMENTS_PER_UPLOAD) {
          if (!firstError) {
            firstError = `Maksimal ${MAX_ATTACHMENTS_PER_UPLOAD} lampiran per pengiriman.`;
          }
          break;
        }
        next.push(file);
      }

      setSelectedFiles(next);
      setFileError(firstError);
      syncInputFiles(fileInputRef.current, next);
    },
    [selectedFiles]
  );

  const removeFile = React.useCallback((indexToRemove: number) => {
    setSelectedFiles((prev) => {
      const next = prev.filter((_, idx) => idx !== indexToRemove);
      syncInputFiles(fileInputRef.current, next);
      return next;
    });
    setFileError(null);
  }, []);

  const clearFiles = React.useCallback(() => {
    setSelectedFiles([]);
    setFileError(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }, []);

  return {
    fileInputRef,
    selectedFiles,
    fileError,
    handleFileChange,
    removeFile,
    clearFiles,
  };
}

export function SelectedAttachmentGrid({
  files,
  onRemove,
}: {
  files: File[];
  onRemove: (index: number) => void;
}) {
  const previewUrls = React.useMemo(
    () =>
      files.map((file) =>
        file.type.startsWith("image/") ? URL.createObjectURL(file) : null
      ),
    [files]
  );

  React.useEffect(() => {
    return () => {
      for (const url of previewUrls) {
        if (url) {
          URL.revokeObjectURL(url);
        }
      }
    };
  }, [previewUrls]);

  if (files.length === 0) {
    return null;
  }

  return (
    <div className="flex flex-wrap gap-2.5">
      {files.map((file, index) => {
        const previewUrl = previewUrls[index];
        const meta = previewUrl ? null : getFileVisualMeta(file);

        return (
          <div
            key={`${file.name}-${file.size}-${file.lastModified}-${index}`}
            className="relative flex w-24 flex-col items-center rounded-lg border border-border bg-muted/30 p-1.5"
          >
            <button
              type="button"
              onClick={() => onRemove(index)}
              aria-label={`Hapus ${file.name}`}
              className="absolute -top-1.5 -right-1.5 z-10 flex size-5 items-center justify-center rounded-full border border-border bg-background text-muted-foreground shadow-xs transition-colors hover:border-destructive hover:bg-destructive hover:text-white"
            >
              <X className="size-3" />
            </button>

            <div className="flex aspect-square w-full items-center justify-center overflow-hidden rounded-md border border-border/60 bg-background">
              {previewUrl ? (
                <img
                  src={previewUrl}
                  alt={file.name}
                  className="size-full object-cover"
                />
              ) : (
                <div className="flex flex-col items-center justify-center gap-1">
                  {meta?.icon}
                  <span
                    className={`rounded px-1.5 py-0.5 text-[9px] font-semibold tracking-wide ${meta?.badgeClass ?? ""}`}
                  >
                    {meta?.badge}
                  </span>
                </div>
              )}
            </div>

            <span
              title={file.name}
              className="mt-1.5 w-full truncate text-center text-[11px] font-medium leading-tight text-foreground"
            >
              {truncateFileName(file.name, 14)}
            </span>
            <span className="text-[10px] text-muted-foreground">
              {formatFileSize(file.size)}
            </span>
          </div>
        );
      })}
    </div>
  );
}
