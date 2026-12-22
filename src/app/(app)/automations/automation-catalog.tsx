import Link from "next/link";
import { DauTrang, Trang } from "@/components/layout/trang";
import {
  BarChart3,
  FileText,
  LayoutTemplate,
  Search,
  Upload,
  Video,
  Zap,
  ArrowRight,
  type LucideIcon,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";

interface CatalogCard {
  moduleNumber: number;
  title: string;
  description: string;
  category: string;
  href: string;
}

const categoryVariants: Record<
  string,
  "blue" | "purple" | "success" | "warning" | "outline"
> = {
  Research: "blue",
  SEO: "purple",
  Content: "success",
  Publishing: "warning",
  Video: "outline",
  Website: "purple",
};

const categoryLabels: Record<string, string> = {
  Research: "Nghiên cứu",
  SEO: "SEO",
  Content: "Nội dung",
  Publishing: "Xuất bản",
  Video: "Video",
  Website: "Dựng web",
};

const categoryIcons: Record<string, LucideIcon> = {
  Research: Search,
  SEO: BarChart3,
  Content: FileText,
  Publishing: Upload,
  Video,
  Website: LayoutTemplate,
};

export function AutomationCatalog({ cards }: { cards: CatalogCard[] }) {
  return (
    <Trang>
      <DauTrang ten="Tự động hóa" moTa="Chạy riêng từng module, với đầy đủ tuỳ chọn, mẫu đã lưu và lịch sử theo dự án.">
        <Link href="/pipelines" className={buttonVariants({ variant: "outline", size: "lg" })}>
          Chạy cả luồng ở Quy trình
        </Link>
      </DauTrang>

      <div className="grid grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-3">
        {cards.map((card) => {
          const Icon = categoryIcons[card.category] ?? Zap;
          return (
            <Card key={card.moduleNumber} data-testid="automation-card">
              <CardContent className="flex h-full flex-col gap-3 pt-5">
                <div className="flex items-start gap-3">
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md border border-border bg-accent">
                    <Icon className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="text-sm font-medium">
                        Module {card.moduleNumber} · {card.title}
                      </span>
                      <Badge variant={categoryVariants[card.category] ?? "outline"}>
                        {categoryLabels[card.category] ?? card.category}
                      </Badge>
                    </div>
                    <p className="mt-1 text-[13px] leading-relaxed text-muted-foreground">
                      {card.description}
                    </p>
                  </div>
                </div>
                <div className="mt-auto pt-1">
                  <Link href={card.href} className={buttonVariants({ variant: "outline" })}>
                    Mở Module {card.moduleNumber} <ArrowRight className="h-4 w-4" aria-hidden />
                  </Link>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </Trang>
  );
}
