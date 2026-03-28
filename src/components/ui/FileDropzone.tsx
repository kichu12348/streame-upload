import { useState, useRef, type ChangeEvent, type DragEvent } from "react";
import { FiFile } from "react-icons/fi";

interface DropzoneProps {
  accept: string;
  label: string;
  hint: string;
  onFile: (f: File) => void;
  file: File | null;
  icon: React.ReactNode;
}

export function FileDropzone({
  accept,
  label,
  hint,
  onFile,
  file,
  icon,
}: DropzoneProps) {
  const [dragging, setDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleDrop = (e: DragEvent) => {
    e.preventDefault();
    setDragging(false);
    const dropped = e.dataTransfer.files[0];
    if (dropped) onFile(dropped);
  };

  return (
    <div>
      <div
        className={`dropzone ${dragging ? "drag-over" : ""}`}
        onDragOver={(e) => {
          e.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={handleDrop}
        onClick={() => inputRef.current?.click()}
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          style={{ display: "none" }}
          onChange={(e: ChangeEvent<HTMLInputElement>) => {
            const f = e.target.files?.[0];
            if (f) onFile(f);
          }}
        />
        <div className="dropzone-icon">{icon}</div>
        <div className="dropzone-title">{label}</div>
        <div className="dropzone-hint">{hint}</div>
      </div>
      {file && (
        <div className="file-chosen">
          <FiFile />
          <span className="file-chosen-name">{file.name}</span>
          <span style={{ color: "var(--text-muted)", fontSize: "0.78rem" }}>
            {(file.size / 1024 / 1024).toFixed(1)} MB
          </span>
        </div>
      )}
    </div>
  );
}
