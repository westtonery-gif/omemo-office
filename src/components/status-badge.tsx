import { Badge } from "@/components/ui/badge";
import type { EmployeeStatus } from "@/lib/company";

const MAP: Record<
  EmployeeStatus,
  { label: string; variant: "success" | "accent" | "warning" }
> = {
  available: { label: "available", variant: "success" },
  working: { label: "working", variant: "accent" },
  waiting_review: { label: "waiting review", variant: "warning" },
};

export function StatusBadge({ status }: { status: EmployeeStatus }) {
  const { label, variant } = MAP[status];
  const pulse = status === "working";
  return (
    <Badge variant={variant} className="gap-1.5">
      <span
        className={
          "inline-block h-1.5 w-1.5 rounded-full bg-current opacity-70" +
          (pulse ? " animate-pulse" : "")
        }
      />
      {label}
    </Badge>
  );
}
