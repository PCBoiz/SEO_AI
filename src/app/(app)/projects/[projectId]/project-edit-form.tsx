"use client";

import { themHttps } from "@/domain/ai/doan-nha-cung-cap";
import { CHUA_CO_WEBSITE, webThat } from "@/domain/projects/chua-co-website";
import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Archive,
  CheckCircle2,
  Loader2,
  Plug,
  Plus,
  ShieldCheck,
  TriangleAlert,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { FormField, Input } from "@/components/ui/input";
import { WordpressHelp } from "@/components/modules/wordpress-help";

interface EditableProject {
  id: string;
  name: string;
  website: string;
  location: string;
  industry: string;
  language: string;
  tone: string;
  status: "active" | "archived";
  competitors: Array<{ id: string; domain: string; priority: number }>;
  wordpress: {
    status: "configured" | "unconfigured" | "disabled" | "error";
    url: string | null;
    username: string | null;
  };
}

interface ProjectEditFormProps {
  project: EditableProject;
  canEdit: boolean;
  canArchive: boolean;
  // Server đã cấu hình WORDPRESS_COM_CLIENT_ID/SECRET → hiện nút kết nối 1 chạm.
  wordpressComConfigured?: boolean;
  // Kết quả quay về từ luồng OAuth (?wpcom=...) để hiện thông báo tiếng Việt.
  wordpressComResult?: string;
}

const wordpressComMessages: Record<
  string,
  { tone: "success" | "error"; text: string }
> = {
  connected: {
    tone: "success",
    text: "Đã kết nối WordPress.com — giờ bạn mở một bài viết là đăng được ngay.",
  },
  denied: {
    tone: "error",
    text: "Bạn đã từ chối cấp quyền ở màn hình WordPress.com. Bấm lại nút kết nối nếu muốn thử lại.",
  },
  state_mismatch: {
    tone: "error",
    text: "Lượt nối đã quá 10 phút. Bấm nối lại từ đầu.",
  },
  missing_code: {
    tone: "error",
    text: "WordPress.com chưa trả lời. Bấm nối lại.",
  },
  failed: {
    tone: "error",
    text: "Chưa nối được WordPress.com. Bấm nối lại; nếu vẫn không được, chép bài rồi dán tay.",
  },
};

interface ApiErrorEnvelope {
  error?: {
    message?: string;
    details?: { issues?: Array<{ path: string; message: string }> };
  };
}

export function ProjectEditForm({
  project,
  canEdit,
  canArchive,
  wordpressComConfigured = false,
  wordpressComResult,
}: ProjectEditFormProps) {
  const router = useRouter();
  const [fields, setFields] = useState({
    name: project.name,
    website: webThat(project.website),
    location: project.location,
    industry: project.industry,
    language: localizePreset(project.language),
    tone: localizePreset(project.tone),
  });
  const [competitors, setCompetitors] = useState(project.competitors);
  const [competitorInput, setCompetitorInput] = useState("");
  const [wordpressEnabled, setWordpressEnabled] = useState(
    project.wordpress.status === "configured",
  );
  const [wordpress, setWordpress] = useState({
    url: project.wordpress.url ?? "",
    username: project.wordpress.username ?? "",
    password: "",
  });
  const [pending, setPending] = useState<"save" | "archive">();
  const [error, setError] = useState<string>();
  const [saved, setSaved] = useState(false);

  function updateField(name: keyof typeof fields, value: string): void {
    setFields((current) => ({ ...current, [name]: value }));
    setSaved(false);
  }

  function addCompetitor(): void {
    const domain = normalizeCompetitor(competitorInput);
    if (!domain) {
      setError("Hãy nhập tên miền đối thủ hợp lệ.");
      return;
    }
    if (competitors.some((competitor) => competitor.domain === domain)) {
      setError("Đối thủ này đã có trong danh sách.");
      return;
    }
    if (competitors.length >= 10) {
      setError("Mỗi dự án có tối đa 10 đối thủ.");
      return;
    }
    setCompetitors((current) => [
      ...current,
      { id: `new-${crypto.randomUUID()}`, domain, priority: 0 },
    ]);
    setCompetitorInput("");
    setError(undefined);
    setSaved(false);
  }

  async function save(event: React.FormEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    if (!canEdit) return;
    setPending("save");
    setError(undefined);
    setSaved(false);
    try {
      const response = await fetch(`/api/v1/projects/${project.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...fields,
          website: themHttps(fields.website) || CHUA_CO_WEBSITE,
          competitors: competitors.map(({ domain, priority }) => ({
            domain,
            priority,
          })),
          wordpress: wordpressEnabled
            ? {
                url: wordpress.url,
                username: wordpress.username,
                password: wordpress.password || undefined,
              }
            : null,
        }),
      });
      if (!response.ok) {
        throw new Error(await readApiError(response));
      }
      setWordpress((current) => ({ ...current, password: "" }));
      setSaved(true);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Cập nhật thất bại.");
    } finally {
      setPending(undefined);
    }
  }

  async function archiveProject(): Promise<void> {
    if (!canArchive || !window.confirm("Bạn có muốn lưu trữ dự án này?")) return;
    setPending("archive");
    setError(undefined);
    try {
      const response = await fetch(`/api/v1/projects/${project.id}`, {
        method: "DELETE",
      });
      if (!response.ok) {
        throw new Error(await readApiError(response));
      }
      router.push("/projects");
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : "Lưu trữ thất bại.");
      setPending(undefined);
    }
  }

  return (
      <form onSubmit={save} className="flex flex-col gap-4">
        <Card>
          <CardHeader><CardTitle>Thông tin website</CardTitle></CardHeader>
          <CardContent className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <FormField label="Tên doanh nghiệp" htmlFor="edit-project-name" required>
              <Input id="edit-project-name" value={fields.name} onChange={(event) => updateField("name", event.target.value)} disabled={!canEdit} />
            </FormField>
            <FormField label="Địa chỉ website" htmlFor="edit-project-website" description="Chưa có thì để trống.">
              <Input id="edit-project-website" inputMode="url" autoCapitalize="none" value={fields.website} onChange={(event) => updateField("website", event.target.value)} disabled={!canEdit} />
            </FormField>
            <FormField label="Địa điểm / thị trường" htmlFor="edit-project-location">
              <Input id="edit-project-location" value={fields.location} onChange={(event) => updateField("location", event.target.value)} disabled={!canEdit} />
            </FormField>
            <FormField label="Ngành nghề" htmlFor="edit-project-industry">
              <Input id="edit-project-industry" value={fields.industry} onChange={(event) => updateField("industry", event.target.value)} disabled={!canEdit} />
            </FormField>
            <FormField label="Ngôn ngữ" htmlFor="edit-project-language" required>
              <Input id="edit-project-language" value={fields.language} onChange={(event) => updateField("language", event.target.value)} disabled={!canEdit} />
            </FormField>
            <FormField label="Giọng văn" htmlFor="edit-project-tone" required>
              <Input id="edit-project-tone" value={fields.tone} onChange={(event) => updateField("tone", event.target.value)} disabled={!canEdit} />
            </FormField>
          </CardContent>
        </Card>

        <Card>
          <CardHeader><CardTitle>Đối thủ</CardTitle></CardHeader>
          <CardContent className="flex flex-col gap-3">
            {canEdit && (
              <FormField label="Thêm đối thủ" htmlFor="edit-competitor-domain">
                <div className="flex gap-2">
                  <Input id="edit-competitor-domain" value={competitorInput} onChange={(event) => setCompetitorInput(event.target.value)} placeholder="competitor.com" />
                  <Button type="button" variant="outline" onClick={addCompetitor}><Plus className="h-3.5 w-3.5" /> Thêm</Button>
                </div>
              </FormField>
            )}
            <div className="flex flex-wrap gap-1.5">
              {competitors.map((competitor) => (
                <Badge key={competitor.id} variant="outline" className="gap-1 pr-1">
                  {competitor.domain}
                  {canEdit && (
                    <button
                      type="button"
                      aria-label={`Xóa ${competitor.domain}`}
                      onClick={() => setCompetitors((current) => current.filter((item) => item.id !== competitor.id))}
                      className="text-muted-foreground hover:text-foreground"
                    >
                      <X className="h-2.5 w-2.5" />
                    </button>
                  )}
                </Badge>
              ))}
              {competitors.length === 0 && <p className="text-[13px] text-muted-foreground">Chưa cấu hình đối thủ.</p>}
            </div>
          </CardContent>
        </Card>

        <details open={Boolean(wordpressComResult)}>
          <summary className="mo-them flex min-h-11 w-fit cursor-pointer items-center text-sm font-medium text-foreground">
            Nối WordPress bằng tay, hoặc ngắt kết nối
          </summary>
        <Card className="mt-2">
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><ShieldCheck className="h-3.5 w-3.5" /> Nối WordPress để đăng bài</CardTitle>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={wordpressEnabled} onChange={(event) => setWordpressEnabled(event.target.checked)} disabled={!canEdit} />
              Website này dùng WordPress
            </label>
            {wordpressEnabled && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <FormField label="WordPress URL" htmlFor="edit-wordpress-url" description="Địa chỉ gốc của site, ví dụ https://tenmien.com — không kèm /wp-admin." required>
                  <Input id="edit-wordpress-url" type="url" placeholder="https://tenmien.com" value={wordpress.url} onChange={(event) => setWordpress((current) => ({ ...current, url: event.target.value }))} disabled={!canEdit} />
                </FormField>
                <FormField label="Tên đăng nhập" htmlFor="edit-wordpress-username" description="Username đăng nhập WP (site tự host) — không phải email, không phải tên hiển thị." required>
                  <Input id="edit-wordpress-username" placeholder="vd: admin" value={wordpress.username} onChange={(event) => setWordpress((current) => ({ ...current, username: event.target.value }))} disabled={!canEdit} />
                </FormField>
                {canEdit && (
                  <FormField label="Mật khẩu ứng dụng / token" htmlFor="edit-wordpress-password" description={project.wordpress.status === "configured" ? "Để trống để giữ thông tin đã mã hóa hiện tại." : "Application Password (site tự host) hoặc OAuth2 token (site WordPress.com) — xem hướng dẫn bên dưới."}>
                    <Input id="edit-wordpress-password" type="password" placeholder="abcd EFGH ijkl MNOP qrst UVWX" value={wordpress.password} onChange={(event) => setWordpress((current) => ({ ...current, password: event.target.value }))} autoComplete="new-password" />
                  </FormField>
                )}
              </div>
            )}
            {wordpressComResult && wordpressComMessages[wordpressComResult] && (
              <p
                role={
                  wordpressComMessages[wordpressComResult].tone === "error"
                    ? "alert"
                    : "status"
                }
                className={`flex items-start gap-2 rounded-md border p-3 text-[13px] ${
                  wordpressComMessages[wordpressComResult].tone === "success"
                    ? "border-success/30 bg-success/5 text-success"
                    : "border-destructive/30 bg-destructive/10 text-destructive"
                }`}
              >
                {wordpressComMessages[wordpressComResult].tone === "success" ? (
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                ) : (
                  <TriangleAlert className="mt-0.5 h-3.5 w-3.5 shrink-0" />
                )}
                {wordpressComMessages[wordpressComResult].text}
              </p>
            )}

            {wordpressEnabled && canEdit && wordpressComConfigured && (
              <div className="flex flex-col gap-2 rounded-lg border border-spectrum-3/30 bg-spectrum-3/5 p-3">
                <p className="text-[13px] text-foreground">
                  Site của bạn ở trên <span className="font-medium">WordPress.com</span> (địa chỉ *.wordpress.com, gói Free/Cá nhân/Cao cấp)?
                </p>
                <p className="text-[13px] text-muted-foreground">
                  Bấm nút dưới, chọn website của bạn rồi bấm Approve. Máy tự quay lại đây.
                </p>
                <a
                  href={`/api/v1/integrations/wordpress-com/start?projectId=${encodeURIComponent(project.id)}`}
                  className="inline-flex min-h-11 w-fit items-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-primary-foreground hover:bg-primary/90"
                >
                  <Plug className="h-3.5 w-3.5" /> Kết nối WordPress.com
                </a>
              </div>
            )}

            {wordpressEnabled && <WordpressHelp />}
            <p className="text-[13px] text-muted-foreground">Mật khẩu được mã hoá khi lưu. Nối xong, mở một bài viết và bấm Gửi bản nháp để đăng.</p>
          </CardContent>
        </Card>
        </details>

        {error && <p role="alert" className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-[13px] text-destructive">{error}</p>}
        {saved && <p role="status" className="flex items-center gap-2 text-[13px] text-success"><CheckCircle2 className="h-3.5 w-3.5" /> Đã lưu thay đổi.</p>}

        {(canEdit || canArchive) && (
          <div className="flex flex-wrap items-center justify-between gap-3">
            {canArchive ? (
              <Button type="button" variant="ghost" onClick={archiveProject} disabled={Boolean(pending)}>
                {pending === "archive" ? <Loader2 className="h-3.5 w-3.5 animate-spin" /> : <Archive className="h-3.5 w-3.5" />}
                Lưu trữ website
              </Button>
            ) : <span />}
            {canEdit && (
              <Button type="submit" disabled={Boolean(pending)}>
                {pending === "save" && <Loader2 className="h-3.5 w-3.5 animate-spin" />}
                Lưu thay đổi
              </Button>
            )}
          </div>
        )}
      </form>
  );
}

async function readApiError(response: Response): Promise<string> {
  const payload = (await response.json().catch(() => ({}))) as ApiErrorEnvelope;
  return payload.error?.details?.issues?.[0]?.message ?? payload.error?.message ?? "Yêu cầu thất bại.";
}

function localizePreset(value: string): string {
  const presets: Record<string, string> = {
    English: "Tiếng Anh",
    Vietnamese: "Tiếng Việt",
    Professional: "Chuyên nghiệp",
    Engaging: "Cuốn hút",
    Technical: "Chuyên sâu kỹ thuật",
    Conversational: "Trò chuyện tự nhiên",
    Authoritative: "Uy tín",
    Friendly: "Thân thiện",
    Formal: "Trang trọng",
    Casual: "Gần gũi",
  };
  return presets[value] ?? value;
}

function normalizeCompetitor(value: string): string | undefined {
  try {
    const url = new URL(value.includes("://") ? value : `https://${value}`);
    if (!["http:", "https:"].includes(url.protocol) || url.username || url.password || url.port) return undefined;
    if (url.hostname !== "localhost" && !url.hostname.includes(".")) return undefined;
    return url.hostname.toLowerCase().replace(/\.$/, "");
  } catch {
    return undefined;
  }
}
