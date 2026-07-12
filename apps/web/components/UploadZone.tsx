"use client";

import { UploadCloud } from "lucide-react";
import { useCallback, useState } from "react";

type UploadZoneProps = {
  onFile: (file: File) => void;
};

export function UploadZone({ onFile }: UploadZoneProps) {
  const [dragging, setDragging] = useState(false);

  const handleDrop = useCallback(
    (event: React.DragEvent<HTMLLabelElement>) => {
      event.preventDefault();
      setDragging(false);
      const file = event.dataTransfer.files[0];
      if (file) onFile(file);
    },
    [onFile]
  );

  return (
    <label
      className={`upload-zone ${dragging ? "is-dragging" : ""}`}
      onDragOver={(event) => {
        event.preventDefault();
        setDragging(true);
      }}
      onDragLeave={() => setDragging(false)}
      onDrop={handleDrop}
    >
      <UploadCloud aria-hidden="true" size={34} />
      <strong>Drop a CSV here or choose a file</strong>
      <span>Preview happens locally. AI extraction starts only after confirmation.</span>
      <input
        type="file"
        accept=".csv,text/csv"
        onChange={(event) => {
          const file = event.target.files?.[0];
          if (file) onFile(file);
        }}
      />
    </label>
  );
}
