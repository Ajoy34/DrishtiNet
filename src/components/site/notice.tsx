import type { ReactNode } from "react";
import { AlertTriangle, Info, Stethoscope, Construction } from "lucide-react";
import { cn } from "@/lib/utils";

const styles = {
  info: { box: "border-primary/25 bg-secondary", Icon: Info },
  medical: { box: "border-primary/30 bg-secondary", Icon: Stethoscope },
  warning: { box: "border-cta bg-cta/15", Icon: AlertTriangle },
  /** Something the team still has to supply (spec: clearly-labelled placeholders). */
  placeholder: { box: "border-dashed border-cta bg-cta/10", Icon: Construction },
} as const;

export function Notice({
  variant = "info",
  children,
  className,
}: {
  variant?: keyof typeof styles;
  children: ReactNode;
  className?: string;
}) {
  const { box, Icon } = styles[variant];
  return (
    <div role="note" className={cn("flex gap-3 rounded-xl border p-4 text-sm", box, className)}>
      <Icon aria-hidden="true" className="mt-0.5 size-5 shrink-0" />
      <div className="space-y-1">{children}</div>
    </div>
  );
}
