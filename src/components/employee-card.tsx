import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { PixelAvatar } from "@/components/pixel-avatar";
import { StatusBadge } from "@/components/status-badge";
import type { Employee } from "@/lib/company";

export function EmployeeCard({ employee }: { employee: Employee }) {
  return (
    <Link href={`/employee/${employee.id}`} className="group block">
      <Card className="transition-all group-hover:-translate-y-0.5 group-hover:shadow-md">
        <CardContent className="flex items-center gap-3 p-4">
          <PixelAvatar seed={employee.id} size={44} />
          <div className="min-w-0 flex-1">
            <div className="truncate font-medium leading-tight">{employee.name}</div>
            <div className="truncate text-sm text-muted-foreground">{employee.role}</div>
            <div className="mt-1.5">
              <StatusBadge status={employee.status} />
            </div>
          </div>
        </CardContent>
      </Card>
    </Link>
  );
}
