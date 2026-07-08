import Link from "next/link";
import { notFound } from "next/navigation";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { PixelAvatar } from "@/components/pixel-avatar";
import { StatusBadge } from "@/components/status-badge";
import { AskQuestion } from "@/components/ask-question";
import { DEPARTMENTS, getDepartment, getEmployee, allEmployees } from "@/lib/company";
import { ArrowLeft, Wrench, Sparkles, CheckCircle2, History } from "lucide-react";

export function generateStaticParams() {
  return allEmployees().map((e) => ({ id: e.id }));
}

export default function EmployeePage({ params }: { params: { id: string } }) {
  const employee = getEmployee(params.id);
  if (!employee) notFound();
  const department = getDepartment(employee.departmentId);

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
          <div className="flex flex-wrap items-center gap-4">
            <PixelAvatar seed={employee.id} size={64} />
            <div className="flex-1">
              <CardTitle className="text-xl">{employee.name}</CardTitle>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-sm">
                <Badge variant="secondary">{employee.role}</Badge>
                <span className="text-muted-foreground">
                  {department?.emoji} {department?.name}
                </span>
                <StatusBadge status={employee.status} />
              </div>
              <div className="mt-1 text-sm text-muted-foreground">
                Manager: <span className="font-medium text-foreground">{employee.managerName}</span>
              </div>
            </div>
            {employee.realAgentRef && (
              <code className="rounded bg-emerald-100 px-2 py-1 text-xs text-emerald-700">
                real agent · {employee.realAgentRef}
              </code>
            )}
          </div>
        </CardHeader>
      </Card>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <div className="rounded-lg bg-secondary/60 p-4">
          <div className="text-xs text-muted-foreground">Days in company</div>
          <div className="mt-1 text-2xl font-semibold">{employee.daysInCompany}</div>
        </div>
        <div className="rounded-lg bg-secondary/60 p-4">
          <div className="text-xs text-muted-foreground">Completed tasks</div>
          <div className="mt-1 text-2xl font-semibold">{employee.completedTasks.length}</div>
        </div>
        <div className="rounded-lg bg-secondary/60 p-4">
          <div className="text-xs text-muted-foreground">Success rate</div>
          <div className="mt-1 text-2xl font-semibold">{employee.successRate}%</div>
        </div>
        <div className="rounded-lg bg-secondary/60 p-4">
          <div className="text-xs text-muted-foreground">Current task</div>
          <div className="mt-1 line-clamp-2 text-sm font-medium">
            {employee.currentTask ?? "— свободен"}
          </div>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* System prompt */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base">System prompt</CardTitle>
            </CardHeader>
            <CardContent>
              <pre className="whitespace-pre-wrap rounded-md border bg-muted/50 p-3 font-mono text-xs text-muted-foreground">
                {employee.systemPrompt}
              </pre>
            </CardContent>
          </Card>

          {/* Personality */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Sparkles className="h-4 w-4 text-accent" /> Personality
              </CardTitle>
            </CardHeader>
            <CardContent className="text-sm text-muted-foreground">{employee.personality}</CardContent>
          </Card>

          {/* Work history */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <History className="h-4 w-4 text-muted-foreground" /> Work history
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-2">
              {employee.workHistory.map((w, i) => (
                <div key={i} className="flex items-start gap-3 rounded-md border p-3 text-sm">
                  <div className="flex-1">
                    <div className="font-medium">{w.title}</div>
                    <div className="text-muted-foreground">{w.result}</div>
                  </div>
                  <span className="text-xs text-muted-foreground">{w.when}</span>
                </div>
              ))}
            </CardContent>
          </Card>

          <AskQuestion
            name={employee.name}
            role={employee.role}
            managerName={employee.managerName}
            departmentId={employee.departmentId}
          />
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base">Skills</CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {employee.skills.map((s) => (
                <Badge key={s} variant="secondary">
                  {s}
                </Badge>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <Wrench className="h-4 w-4 text-muted-foreground" /> Tools
                <Badge variant="warning" className="ml-1">
                  mock
                </Badge>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex flex-wrap gap-2">
              {employee.tools.map((t) => (
                <Badge key={t} variant="outline">
                  {t}
                </Badge>
              ))}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-base">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Completed tasks
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-1.5 text-sm">
              {employee.completedTasks.map((t) => (
                <div key={t} className="flex items-center gap-2 text-muted-foreground">
                  <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" /> {t}
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
