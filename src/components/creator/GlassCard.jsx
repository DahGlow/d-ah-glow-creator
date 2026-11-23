import { cn } from "@/lib/utils";

export default function GlassCard({ children, className, as: Tag = "div", ...rest }) {
  return (
    <Tag className={cn("glass-tile rounded-3xl", className)} {...rest}>
      {children}
    </Tag>
  );
}