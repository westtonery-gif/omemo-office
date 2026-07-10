import { NextResponse } from "next/server";
import { spawn } from "node:child_process";
import { existsSync } from "node:fs";
import path from "node:path";
import type { MissionRun } from "@/lib/types";
import { toCoreGoal } from "@/lib/mission";

/**
 * Start Mission — РЕАЛЬНЫЙ прогон ядра.
 * Запускает `serve_mission.py` (GlobalDirector-уровень → ozonolog_factory на
 * mock-данных) как подпроцесс и отдаёт его MissionRun как есть. Если ядро
 * недоступно (нет python / ошибка) — фолбэк на прежний mock, чтобы офис не падал.
 */
export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CORE = path.resolve(process.cwd(), "..", "omemo-main-core");
const SCRIPT = path.resolve(CORE, "serve_mission.py");

/** Python для ядра: OMEMO_PYTHON → core .venv → python из PATH (fallback). */
function resolvePython(): string {
  if (process.env.OMEMO_PYTHON) return process.env.OMEMO_PYTHON;
  const candidates = [
    path.resolve(CORE, ".venv", "Scripts", "python.exe"), // Windows
    path.resolve(CORE, ".venv", "bin", "python"), // Unix
  ];
  for (const p of candidates) if (existsSync(p)) return p;
  return "python"; // последний fallback — python из PATH (может не иметь зависимостей ядра)
}
const PY = resolvePython();

// Таймаут прогона ядра. Реальный LLM-вызов (script_writer=llm) дольше mock/fake,
// поэтому дефолт 60с; настраивается через OMEMO_MISSION_TIMEOUT_MS.
const CORE_TIMEOUT_MS = Number(process.env.OMEMO_MISSION_TIMEOUT_MS) || 60000;

// Цель передаём в python через STDIN (UTF-8) — argv на Windows теряет кириллицу.
function runCore(goalJson: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const child = spawn(PY, [SCRIPT], {
      windowsHide: true,
      env: { ...process.env, PYTHONUTF8: "1", PYTHONIOENCODING: "utf-8" },
    });
    let out = "";
    let err = "";
    const timer = setTimeout(() => {
      child.kill();
      reject(new Error(`core timeout (${CORE_TIMEOUT_MS}ms)`));
    }, CORE_TIMEOUT_MS);
    child.stdout.on("data", (d) => (out += d.toString("utf8")));
    child.stderr.on("data", (d) => (err += d.toString("utf8")));
    child.on("error", (e) => {
      clearTimeout(timer);
      reject(e);
    });
    child.on("close", (code) => {
      clearTimeout(timer);
      code === 0 ? resolve(out) : reject(new Error(err || `python exit ${code}`));
    });
    child.stdin.write(Buffer.from(goalJson, "utf8"));
    child.stdin.end();
  });
}

export async function POST(req: Request) {
  // Единая сериализация заказа человека → цель ядра ({brief, product}).
  // Принимает и структурированный payload {factory, goal, constraints}, и legacy {goal}.
  let goal: { brief: string; product: string } | undefined;
  try {
    goal = toCoreGoal(await req.json());
  } catch {
    // тела нет/битое — используем дефолтную цель в ядре
  }

  try {
    const out = await runCore(JSON.stringify(goal ?? {}));
    const run = JSON.parse(out) as MissionRun;
    return NextResponse.json(run);
  } catch (e) {
    console.error(
      `[mission] прогон ядра не удался. python="${PY}" script="${SCRIPT}". ` +
        "Проверь OMEMO_PYTHON или наличие omemo-main-core/.venv. Фолбэк на mock. Причина:",
      e,
    );
    return NextResponse.json(mockRun());
  }
}

/** Фолбэк, если ядро недоступно (офис не должен падать). */
function mockRun(): MissionRun {
  const rid = (p: string) => `${p}-${Math.random().toString(16).slice(2, 14)}`;
  const ts = () => Number((Date.now() / 1000).toFixed(3));
  const product = "эко-кружка для кофе";
  return {
    run_id: rid("mission"),
    workflow_name: "ozon_product_launch",
    status: "completed",
    current_node: "__end__",
    error: null,
    state: {
      product,
      ozon_result: {
        status: "completed",
        artifacts: [{ kind: "ozon_analysis", content: `ozonolog_factory: ozon_analysis for '${product}' (fallback)` }],
        metadata: { run_id: rid("ozonolog-run"), factory: "ozonolog_factory", source: "fallback-mock" },
        reason: null,
      },
    },
    history: [
      { type: "run_started", ts: ts(), entry: "ozon_analysis" },
      { type: "step_started", ts: ts(), node: "ozon_analysis", agent: "ozonolog_factory" },
      { type: "step_finished", ts: ts(), node: "ozon_analysis", agent: "ozonolog_factory", signal: "completed" },
      { type: "run_completed", ts: ts() },
    ],
  };
}
