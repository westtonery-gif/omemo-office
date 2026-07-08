import Link from "next/link";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmployeeCard } from "@/components/employee-card";
import type { Department } from "@/lib/company";
import { Briefcase, ArrowRight } from "lucide-react";

export function DepartmentCard({ department }: { department: Department }) {
  return (
    <Card>
      <CardHeader className="border-b">
        <div className="flex items-start justify-between gap-3">
          <div>
            <Link href={`/departments/${department.id}`} className="group">
              <CardTitle className="flex items-center gap-2 text-lg group-hover:underline underline-offset-4">
                <span className="text-xl">{department.emoji}</span>
                {department.name}
                <ArrowRight className="h-4 w-4 opacity-0 transition-opacity group-hover:opacity-100" />
              </CardTitle>
            </Link>
            <p className="mt-1 text-sm text-muted-foreground">{department.mission}</p>
          </div>
          <Link href={`/departments/${department.id}`}>
            <Badge variant={department.isReal ? "success" : "secondary"}>
              {department.isReal ? "real factory" : "mock"}
            </Badge>
          </Link>
        </div>
        <div className="mt-3 flex items-center gap-2 text-sm">
          <Briefcase className="h-4 w-4 text-muted-foreground" />
          <span className="font-medium">{department.directorName}</span>
          <span className="text-muted-foreground">· Director</span>
          <code className="ml-auto rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
            {department.factoryExecutor}
          </code>
        </div>
      </CardHeader>
      <CardContent className="pt-5">
        <div className="mb-2 text-xs font-medium uppercase tracking-wide text-muted-foreground">
          Employees
        </div>
        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {department.employees.map((e) => (
            <EmployeeCard key={e.id} employee={e} />
          ))}
        </div>
      </CardContent>
    </Card>
  );
}
