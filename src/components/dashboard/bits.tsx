"use client";

import { Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Notice } from "@/components/site/notice";
import { downloadCsv, toCsv, type CsvColumn } from "@/lib/csv";

export function LoadState({
  loading,
  error,
  retry,
  labels,
}: {
  loading: boolean;
  error: boolean;
  retry: () => void;
  labels: { loading: string; error: string; retry: string };
}) {
  if (loading) return <p role="status" className="text-muted-foreground">{labels.loading}</p>;
  if (error)
    return (
      <Notice variant="warning">
        <p>{labels.error}</p>
        <Button size="sm" variant="outline" onClick={retry}>
          {labels.retry}
        </Button>
      </Notice>
    );
  return null;
}

export function ExportButton<T>({ rows, columns, filename, label }: { rows: T[]; columns: CsvColumn<T>[]; filename: string; label: string }) {
  return (
    <Button
      size="sm"
      variant="outline"
      disabled={rows.length === 0}
      onClick={() => downloadCsv(`${filename}-${new Date().toISOString().slice(0, 10)}.csv`, toCsv(rows, columns))}
    >
      <Download aria-hidden="true" />
      {label}
    </Button>
  );
}
