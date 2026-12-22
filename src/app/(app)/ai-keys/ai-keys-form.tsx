"use client";

import { LayKhoaGoogle } from "@/components/ai/lay-khoa-google";
import { CauLoi } from "@/components/ui/cau-loi";
import { useState } from "react";
import {
  CheckCircle2,
  ChevronDown,
  ExternalLink,
  Eye,
  EyeOff,
  KeyRound,
  Loader2,
  ShieldAlert,
  ShieldCheck,
  ShieldQuestion,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { FormField, Input } from "@/components/ui/input";
import {
  aiModelCatalog,
  costIcon,
  NGAY_TRA_DANH_MUC,
  speedLabel,
} from "@/domain/ai/ai-model-catalog";
import type { AiProviderId } from "@/domain/ai/ai-model-provider";
import { MODEL_GOOGLE_MIEN_PHI, NOI_LAY_KHOA } from "@/domain/ai/doan-nha-cung-cap";

const CUSTOM_MODEL = "__custom__";

type KeyStatus = "unverified" | "active" | "error";

interface KeyStatusView {
  provider: string;
  configured: boolean;
  status: KeyStatus;
  keyHint: string | null;
  model: string | null;
  lastVerifiedAt: string | null;
  updatedAt: string | null;
}

interface ProviderInfo {
  id: string;
  label: string;
  model: string;
}

interface ApiEnvelope {
  error?: { message?: string };
  key?: KeyStatusView;
  verified?: boolean;
  message?: string;
  model?: string;
}

export function AiKeysForm({
  providers,
  initialKeys,
}: {
  providers: ProviderInfo[];
  initialKeys: KeyStatusView[];
}) {
  const initialMap: Record<string, KeyStatusView | undefined> = {};
  for (const key of initialKeys) initialMap[key.provider] = key;
  const [keys, setKeys] = useState(initialMap);
  const [coKhoa] = useState(() => initialKeys.some((k) => k.configured));

  // Google lên đầu: hãng duy nhất có mức miễn phí.
  const xep = [...providers].sort((a, b) => Number(b.id === "gemini") - Number(a.id === "gemini"));

  return (
    <div className="flex flex-col gap-5">
      <p className="text-[15px] leading-relaxed text-muted-foreground">
        Chỉ cần một khoá là đủ dùng. Chưa có thì lấy khoá Google, miễn phí. Các hãng khác tính tiền theo lượt dùng, bạn trả
        thẳng cho hãng.
      </p>
      <div className="flex flex-col gap-3">
        {xep.map((provider) => (
          <ProviderCard
            key={provider.id}
            provider={provider}
            status={keys[provider.id]}
            // Chưa có khoá nào thì mở sẵn hãng đầu tiên để thấy ngay ô dán.
            moSan={!coKhoa && provider.id === xep[0]?.id}
            onChange={(value) =>
              setKeys((current) => ({ ...current, [provider.id]: value }))
            }
          />
        ))}
      </div>
    </div>
  );
}

function ProviderCard({
  provider,
  status,
  moSan,
  onChange,
}: {
  provider: ProviderInfo;
  status: KeyStatusView | undefined;
  moSan: boolean;
  onChange: (value: KeyStatusView | undefined) => void;
}) {
  const catalog = aiModelCatalog[provider.id as AiProviderId] ?? [];
  const storedModel = status?.model ?? "";
  const storedInCatalog = catalog.some((option) => option.id === storedModel);

  const [modelChoice, setModelChoice] = useState<string>(() => {
    if (storedModel === "") return provider.id === "gemini" ? MODEL_GOOGLE_MIEN_PHI : (catalog[0]?.id ?? CUSTOM_MODEL);
    return storedInCatalog ? storedModel : CUSTOM_MODEL;
  });
  const [customModel, setCustomModel] = useState(
    storedModel !== "" && !storedInCatalog ? storedModel : "",
  );
  const effectiveModel =
    modelChoice === CUSTOM_MODEL ? customModel.trim() : modelChoice;
  const modelReady =
    modelChoice !== CUSTOM_MODEL || customModel.trim().length > 0;

  const [value, setValue] = useState("");
  const [reveal, setReveal] = useState(false);
  const [pending, setPending] = useState<null | "save" | "verify" | "delete">(
    null,
  );
  const [error, setError] = useState<string>();
  const [notice, setNotice] = useState<string>();

  async function call(url: string, method: string): Promise<ApiEnvelope> {
    const response = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        provider: provider.id,
        apiKey: value.trim(),
        model: effectiveModel,
      }),
    });
    const payload = (await response.json().catch(() => ({}))) as ApiEnvelope;
    if (!response.ok) {
      throw new Error(payload.error?.message ?? "Yêu cầu thất bại.");
    }
    return payload;
  }

  /** Lưu xong thì thử khoá luôn: để người dùng bấm riêng thì họ biết khoá sai lúc bài đã hỏng. */
  async function save() {
    if (!value.trim() || !modelReady) return;
    setPending("save");
    setError(undefined);
    setNotice(undefined);
    try {
      const luu = await call("/api/v1/ai/keys", "POST");
      setValue("");
      onChange(luu.key);
      await thuKhoa(luu.key);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Không lưu được khoá.");
    } finally {
      setPending(null);
    }
  }

  async function verify() {
    setPending("verify");
    setError(undefined);
    setNotice(undefined);
    try {
      await thuKhoa(status);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Không thử được khoá.");
    } finally {
      setPending(null);
    }
  }

  async function thuKhoa(hienTai: KeyStatusView | undefined): Promise<void> {
    const payload = await call("/api/v1/ai/keys/verify", "POST");
    if (payload.verified) {
      if (hienTai) onChange({ ...hienTai, status: "active", model: payload.model ?? effectiveModel });
      setNotice("Khoá dùng được.");
      return;
    }
    if (hienTai) onChange({ ...hienTai, status: "error" });
    setError(payload.message ?? "Khoá chưa dùng được.");
  }

  async function remove() {
    setPending("delete");
    setError(undefined);
    setNotice(undefined);
    try {
      await call("/api/v1/ai/keys", "DELETE");
      onChange(undefined);
      setValue("");
      setNotice("Đã xoá khoá.");
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Không xoá được khoá.");
    } finally {
      setPending(null);
    }
  }

  return (
    <details open={moSan} className="group rounded-[14px] border border-border bg-card">
      <summary className="flex min-h-16 cursor-pointer list-none items-center gap-3 px-5 py-3">
        <span className="min-w-0 flex-1">
          <span className="block text-[15px] font-medium text-foreground">{provider.label}{provider.id === "gemini" ? " (miễn phí)" : ""}</span>
          {status?.configured ? (
            <span className="mt-0.5 block truncate text-sm text-muted-foreground">
              {[status.keyHint, status.model].filter(Boolean).join(", ")}
            </span>
          ) : null}
        </span>
        <StatusBadge status={status} />
        <ChevronDown className="h-4 w-4 shrink-0 text-muted-foreground transition-transform group-open:rotate-180" aria-hidden />
      </summary>
      <div className="flex flex-col gap-4 border-t border-border p-5">
        {provider.id === "gemini" && !status?.configured ? <LayKhoaGoogle /> : null}
        <FormField
          label={status?.configured ? "Thay khoá mới" : "Dán khoá vào đây"}
          htmlFor={`ai-key-${provider.id}`}
          description={
            provider.id === "gemini" && !status?.configured ? undefined : <a href={NOI_LAY_KHOA[provider.id as AiProviderId]} target="_blank" rel="noopener noreferrer" className="inline-flex min-h-9 items-center gap-1 text-primary underline-offset-4 hover:underline">
              Lấy khoá {provider.label} <ExternalLink className="h-3.5 w-3.5" aria-hidden />
            </a>
          }
        >
          <div className="flex gap-2">
            <Input
              id={`ai-key-${provider.id}`}
              type={reveal ? "text" : "password"}
              value={value}
              onChange={(event) => setValue(event.target.value)}
              autoComplete="off"
              disabled={pending !== null}
            />
            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={() => setReveal((previous) => !previous)}
              aria-label={reveal ? "Ẩn khoá" : "Hiện khoá"}
            >
              {reveal ? (
                <EyeOff className="h-4 w-4" />
              ) : (
                <Eye className="h-4 w-4" />
              )}
            </Button>
          </div>
        </FormField>

        <FormField
          label="Mẫu AI dùng để viết"
          htmlFor={`ai-model-${provider.id}`}
          description={provider.id === "gemini" ? "Khoá miễn phí nên để bản Flash Lite: các bản khác chỉ được rất ít lượt mỗi ngày." : `Không biết chọn gì thì để nguyên. 💲 càng ít càng rẻ. Danh mục tra ngày ${NGAY_TRA_DANH_MUC}.`}
        >
          <select
            id={`ai-model-${provider.id}`}
            value={modelChoice}
            onChange={(event) => setModelChoice(event.target.value)}
            disabled={pending !== null}
            className="flex h-10 w-full rounded-md border border-border bg-input px-3 py-1.5 text-sm text-foreground"
          >
            {catalog.map((option) => (
              <option key={option.id} value={option.id}>
                {option.label} · {costIcon(option.cost)} ·{" "}
                {speedLabel(option.speed)}
              </option>
            ))}
            <option value={CUSTOM_MODEL}>Tự nhập tên mẫu khác</option>
          </select>
        </FormField>
        {modelChoice === CUSTOM_MODEL && (
          <Input
            value={customModel}
            onChange={(event) => setCustomModel(event.target.value)}
            placeholder="ví dụ: gpt-5.6-terra, claude-opus-5, gemini-3.8-flash"
            disabled={pending !== null}
          />
        )}

        {error ? <CauLoi loi={error} /> : null}
        {notice && (
          <p role="status" className="text-sm text-success">
            {notice}
          </p>
        )}

        <div className="flex flex-wrap gap-2">
          <Button
            type="button"
            onClick={save}
            disabled={pending !== null || !value.trim() || !modelReady}
          >
            {pending === "save" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <KeyRound className="h-4 w-4" />
            )}
            {pending === "save" ? "Đang kiểm khoá" : "Lưu khoá"}
          </Button>
          {status?.configured && (
          <Button
            type="button"
            variant="outline"
            onClick={verify}
            disabled={pending !== null}
          >
            {pending === "verify" ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <ShieldCheck className="h-4 w-4" />
            )}
            Thử lại khoá
          </Button>
          )}
          {status?.configured && (
            <Button
              type="button"
              variant="ghost"
              onClick={remove}
              disabled={pending !== null}
            >
              {pending === "delete" ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Trash2 className="h-4 w-4" />
              )}
              Xoá
            </Button>
          )}
        </div>
      </div>
    </details>
  );
}

function StatusBadge({ status }: { status: KeyStatusView | undefined }) {
  if (!status?.configured) {
    return <Badge variant="outline">Chưa có</Badge>;
  }
  if (status.status === "active") {
    return (
      <Badge variant="success">
        <CheckCircle2 className="mr-1 h-3 w-3" />
        Dùng được
      </Badge>
    );
  }
  if (status.status === "error") {
    return (
      <Badge variant="destructive">
        <ShieldAlert className="mr-1 h-3 w-3" />
        Cần xem lại
      </Badge>
    );
  }
  return (
    <Badge variant="blue">
      <ShieldQuestion className="mr-1 h-3 w-3" />
      Chưa thử
    </Badge>
  );
}
