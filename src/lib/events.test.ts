/**
 * Тесты проекции событий (event formatter). Запуск:
 *   node --test --experimental-strip-types src/lib/events.test.ts
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { eventEmployeeName, eventEmoji, projectEvents, statusLabel, type HistoryEvent } from "./events.ts";

const history: HistoryEvent[] = [
  { type: "run_started", ts: 0 },
  { type: "step_started", node: "research", ts: 1 },
  { type: "step_finished", node: "research", signal: "completed", ts: 2 },
  { type: "step_started", node: "script", ts: 3 },
  { type: "step_finished", node: "script", signal: "completed", ts: 4 },
  { type: "step_started", node: "qa", ts: 5 },
  { type: "step_finished", node: "qa", signal: "rejected", ts: 6 },
  { type: "step_started", node: "qa", ts: 7 },
  { type: "step_finished", node: "qa", signal: "approved", ts: 8 },
  { type: "step_started", node: "assemble", ts: 9 },
  { type: "step_finished", node: "assemble", signal: "completed", ts: 10 },
  { type: "run_completed", ts: 11 },
];

test("projectEvents: history → события со статусами", () => {
  const events = projectEvents(history, { videoUri: "/api/media/m1/final_video.mp4" });
  const pairs = events.map((e) => [e.employee_id, e.status]);
  assert.deepEqual(pairs[0], ["rin", "working"]);
  assert.deepEqual(pairs[1], ["rin", "done"]);
  assert.ok(events.every((e) => e.timestamp && e.message));
  // артефакт на завершении сборки
  const assembleDone = events.find((e) => e.message === "Видео собрано")!;
  assert.equal(assembleDone.artifact?.uri, "/api/media/m1/final_video.mp4");
});

test("projectEvents: QA-петля видна", () => {
  const zed = projectEvents(history).filter((e) => e.employee_id === "zed").map((e) => [e.status, e.message]);
  assert.deepEqual(zed, [
    ["reviewing", "Проверяю сценарий"],
    ["done", "Вернул на доработку"],
    ["reviewing", "Проверяю сценарий"],
    ["done", "Сценарий принят"],
  ]);
});

test("projectEvents: пустая история безопасна", () => {
  assert.deepEqual(projectEvents([]), []);
});

test("форматтеры: имя/эмодзи/статус", () => {
  assert.equal(eventEmployeeName("leo"), "Leo");
  assert.equal(eventEmoji("zed"), "✅");
  assert.equal(statusLabel("working"), "работает");
});
