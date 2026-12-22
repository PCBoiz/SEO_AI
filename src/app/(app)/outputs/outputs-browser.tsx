"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ChevronRight, Pin } from "lucide-react";
import { OutputBlockView } from "@/components/viz/output-block-view";
import { OLoc } from "./o-loc";

export interface OutputRecord {
  id: string;
  moduleKey: string;
  moduleTitle: string;
  projectId: string;
  projectName: string;
  luc: string;
  pinned: boolean;
  outputBlocks: Array<{ key: string; label: string }>;
  output: Record<string, unknown>;
}

export function OutputsBrowser({
  records,
  projects,
}: {
  records: OutputRecord[];
  projects: Array<{ id: string; name: string }>;
}) {
  const [projectId, setProjectId] = useState("");
  const [query, setQuery] = useState("");

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    return records.filter((record) => {
      if (projectId && record.projectId !== projectId) return false;
      if (!needle) return true;
      // Tìm cả trong nội dung kết quả, không chỉ tên việc.
      const haystack = [record.moduleTitle, ...record.outputBlocks.map((b) => chuoi(record.output[b.key]))];
      return haystack.join(" ").toLowerCase().includes(needle);
    });
  }, [records, projectId, query]);

  return (
    <div className="flex flex-col gap-4">
      <OLoc
        tim={query}
        doiTim={setQuery}
        goiY="Tìm trong kết quả"
        duAn={projects.map((p) => ({ id: p.id, ten: p.name }))}
        duAnId={projectId}
        doiDuAn={setProjectId}
      />
      {filtered.length === 0 ? (
        <p className="py-10 text-center text-sm text-muted-foreground">Không có kết quả nào khớp.</p>
      ) : (
        <div className="divide-y divide-border overflow-hidden rounded-[14px] border border-border bg-card">
          {filtered.map((record) => (
            <KetQua key={record.id} record={record} />
          ))}
        </div>
      )}
    </div>
  );
}

const chuoi = (x: unknown): string => (typeof x === "string" ? x : "");

function KetQua({ record }: { record: OutputRecord }) {
  // Chỉ dựng nội dung khi mở: hai trăm khối kết quả dựng sẵn làm trang ì hẳn.
  const [daMo, setDaMo] = useState(false);
  const blocks = record.outputBlocks.filter((b) => chuoi(record.output[b.key]).length > 0);

  return (
    <details className="group" onToggle={(e) => e.currentTarget.open && setDaMo(true)}>
      <summary className="flex cursor-pointer list-none items-center gap-3 px-4 py-4 transition-colors hover:bg-accent md:px-5">
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2 text-[15px] font-medium text-foreground">
            {record.moduleTitle}
            {record.pinned ? <Pin className="h-3.5 w-3.5 shrink-0 text-primary" aria-label="Đã ghim" /> : null}
          </span>
          <span className="mt-1 block truncate text-sm text-muted-foreground">
            {record.projectName}, {record.luc}
          </span>
        </span>
        <ChevronRight className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-90" aria-hidden />
      </summary>
      {daMo ? (
        <div className="flex flex-col gap-4 border-t border-border p-4 md:p-5">
          {blocks.length === 0 ? <p className="text-sm text-muted-foreground">Kết quả này không có nội dung để hiện.</p> : null}
          {blocks.map((b) => (
            <OutputBlockView key={b.key} blockKey={b.key} label={b.label} value={chuoi(record.output[b.key])} />
          ))}
          <Link
            href={`/automations/run/${record.moduleKey}`}
            className="inline-flex min-h-11 w-fit items-center text-sm text-primary underline-offset-4 hover:underline"
          >
            Mở việc này để chạy lại
          </Link>
        </div>
      ) : null}
    </details>
  );
}
