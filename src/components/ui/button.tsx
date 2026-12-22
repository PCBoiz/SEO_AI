import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

export const buttonVariants = cva(
// `transition-all` (tức `transition: all`) bị cấm: trình duyệt phải theo dõi MỌI
// thuộc tính, kể cả thứ đổi vì bố cục, nên dễ sinh hoạt ảnh không ai đặt.
// Nêu đúng sáu thuộc tính nút này thật sự đổi. 150ms nằm trong dải phản hồi
// nút (100–160ms). Luật: github.com/emilkowalski/skills, skills/animate.
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-[color,background-color,border-color,box-shadow,transform,opacity] duration-150 disabled:pointer-events-none disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background",
  {
    variants: {
      variant: {
        default:
          "bg-primary text-primary-foreground hover:bg-primary/90 active:scale-[0.98]",
        destructive:
          "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline:
          "border border-border bg-card text-foreground hover:bg-accent hover:text-accent-foreground",
        secondary:
          "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost:
          "text-muted-foreground hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline p-0 h-auto",
      },
      size: {
        // 40px — vẫn gọn nhưng đủ để ngón tay bấm trúng. `sm` cố ý giữ 32px:
        // nó chỉ dùng trong bảng và thanh công cụ dày đặc, nơi nút to sẽ phá bố
        // cục. Ngưỡng WCAG AA là 24px nên `sm` vẫn đạt chuẩn.
        default: "h-10 px-4 py-1.5",
        sm: "h-8 px-3 text-[13px]",
        lg: "h-11 px-5",
        // 44px, ngưỡng tối thiểu cho một điểm bấm bằng ngón tay. Đo được 32px
        // ở bản cũ, và nút biểu tượng có mặt trên MỌI trang nên một lần sửa ở
        // đây gỡ được hàng trăm lượt trượt.
        icon: "size-11",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {}

export function Button({ className, variant, size, ...props }: ButtonProps) {
  return (
    <button
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  );
}
