import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { EmployeeCard } from "@/components/employee-card";
import { StatusBadge } from "@/components/status-badge";
import { DEPARTMENTS, getDepartment } from "@/lib/company";
import { ArrowLeft, Briefcase, Loader2, FileCheck2 } from "lucide-react";

export function generateStaticParams() {
  return DEPARTMENTS.map((d) => ({ id: d.id }));
}

export default function DepartmentPage({ params }: { params: { id: string } }) {
  const department = getDepartment(params.id);
  if (!department) notFound();

  const active = department.employees.filter((e) => e.currentTask);
  const artifacts = department.employees.flatMap((e) =>
    e.workHistory.map((w) => ({ owner: e.name, ...w }))
  );

  return (
    <div className="space-y-6">
      <Link
        href="/"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to Office
      </Link>

      {/* Header */}
      <Card>
        <CardHeader>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <CardTitle className="flex items-center gap-2 text-xl">
                <span className="text-2xl">{department.emoji}</span>
                {department.name}
              </CardTitle>
              <p className="mt-1 text-sm text-muted-foreground">{department.mission}</p>
              <div className="mt-3 flex items-center gap-2 text-sm">
                <Briefcase className="h-4 w-4 text-muted-foreground" />
                <span className="font-medium">{department.directorName}</span>
                <span className="text-muted-foreground">· Director</span>
              </div>
            </div>
            <div className="flex flex-col items-end gap-2">
              <Badge variant={department.isReal ? "success" : "secondary"}>
                {department.isReal ? "real factory" : "mock"}
              </Badge>
              <code className="rounded bg-muted px-1.5 py-0.5 text-xs text-muted-foreground">
                {department.factoryExecutor}
              </code>
            </div>
          </div>
        </CardHeader>
      </Card>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Employees */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Employees ({department.employees.length})</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="grid gap-3 sm:grid-cols-2">
                {department.employees.map((e) => (
                  <EmployeeCard key={e.id} employee={e} />
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Artifacts */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <FileCheck2 className="h-4 w-4 text-emerald-600" /> Artifacts
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {artifacts.map((a, i) => (
                <div key={i} className="flex items-start gap-3 rounded-md border p-3 text-sm">
                  <FileCheck2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                  <div className="flex-1">
                    <div className="font-medium">{a.title}</div>
                    <div className="text-muted-foreground">{a.result}</div>
                  </div>
                  <div className="text-right text-xs text-muted-foreground">
                    <div>{a.owner}</div>
                    <div>{a.when}</div>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>

        {/* Current work */}
        <div>
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Loader2 className="h-4 w-4 text-accent" /> Current work
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {active.length === 0 && (
                <p className="text-sm text-muted-foreground">Сейчас активных задач нет.</p>
              )}
              {active.map((e) => (
                <div key={e.id} className="rounded-md border p-3">
                  <div className="flex items-center justify-between gap-2">
                    <Link
                      href={`/employee/${e.id}`}
                      className="text-sm font-medium hover:underline underline-offset-2"
                    >
                      {e.name}
                    </Link>
                    <StatusBadge status={e.status} />
                  </div>
                  <div className="mt-1 text-sm text-muted-foreground">{e.currentTask}</div>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
