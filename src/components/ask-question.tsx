"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { MessageCircle, Lock, Send } from "lucide-react";

/**
 * Правило потока задач (соответствует DirectorCore → Executor → Agent):
 *  - Human → AI Worker РАЗРЕШЕНО: спросить статус/почему/историю (вопрос).
 *  - Human → AI Worker ЗАПРЕЩЕНО: создать новую задачу. Попытка → редирект
 *    «Создам задачу через вашего директора» и отправка через Room Director.
 */
export function AskQuestion({
  name,
  role,
  managerName,
  departmentId,
}: {
  name: string;
  role: string;
  managerName: string;
  departmentId: string;
}) {
  const [q, setQ] = useState("");
  const [answer, setAnswer] = useState<string | null>(null);
  const [taskBlocked, setTaskBlocked] = useState(false);

  const ask = () => {
    if (!q.trim()) return;
    setTaskBlocked(false);
    setAnswer(
      `«${name}» (${role}): это витринный ответ. Спросить статус, причину решения или историю у AI-исполнителя можно. ` +
        `Но новую задачу ставит директор комнаты.`
    );
  };

  const tryTask = () => {
    setAnswer(null);
    setTaskBlocked(true);
  };

  return (
    <Card>
      <CardContent className="space-y-3 p-5">
        <div className="flex items-center gap-2 font-medium">
          <MessageCircle className="h-4 w-4 text-accent" /> Спросить AI-исполнителя
        </div>
        <textarea
          value={q}
          onChange={(e) => setQ(e.target.value)}
          placeholder={`Спросите ${name}: статус, почему так решено, история…`}
          className="min-h-20 w-full resize-none rounded-md border bg-background p-3 text-sm focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
        />
        <div className="flex flex-wrap items-center gap-2">
          <Button onClick={ask} size="sm">
            <MessageCircle className="h-4 w-4" /> Спросить
          </Button>
          <Button onClick={tryTask} size="sm" variant="outline">
            <Send className="h-4 w-4" /> Поставить задачу
          </Button>
          <span className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Lock className="h-3 w-3" /> задачи — только через директора
          </span>
        </div>
        {answer && (
          <div className="rounded-md border bg-secondary/50 p-3 text-sm text-muted-foreground">{answer}</div>
        )}
        {taskBlocked && (
          <div className="space-y-2 rounded-md border border-amber-300 bg-amber-50 p-3 text-sm text-amber-900">
            <div className="font-medium">Создам задачу через вашего директора</div>
            <p className="text-xs">
              Человек не ставит задачу AI-исполнителю напрямую (DirectorCore → Executor → Agent). Задачу примет{" "}
              <span className="font-medium">{managerName}</span> и распределит её.
            </p>
            <Link href={`/office/${departmentId}`}>
              <Button size="sm" variant="accent">
                Перейти к {managerName}
              </Button>
            </Link>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
