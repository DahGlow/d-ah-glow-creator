import { cn } from "@/lib/utils";

export default function GlassCard({ children, className, as: Tag = "div", ...rest }) {
  return (
    <Tag className={cn("rounded-2xl border border-neutral-200 bg-white", className)} {...rest}>
      {children}
    </Tag>
  );
}