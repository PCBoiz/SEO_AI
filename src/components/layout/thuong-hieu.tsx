import { Orbit } from "lucide-react";

export function ThuongHieu({ phu }: { phu?: string }) {
  return (
    <div className="flex min-w-0 items-center gap-2.5">
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-[9px] bg-foreground text-background">
        <Orbit className="h-[18px] w-[18px]" strokeWidth={2.2} aria-hidden />
      </span>
      <div className="min-w-0 leading-tight">
        <p className="text-[15px] font-semibold tracking-tight text-foreground">Antigravity</p>
        {phu ? <p className="truncate text-[13px] text-muted-foreground">{phu}</p> : null}
      </div>
    </div>
  );
}
