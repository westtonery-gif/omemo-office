/**
 * Тесты Conversation Timeline (детерминированная проекция поверх history). Запуск:
 *   node --test --experimental-strip-types src/lib/timeline.test.ts
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { messagesFromEvents } from "./timeline.ts";
import { projectEvents, type HistoryEvent } from "./events.ts";

// projectTimeline = композиция у потребителя (модалка/тест): projectEvents → messagesFromEvents.
const projectTimeline = (history: HistoryEvent[], missionId: string) =>
  messagesFromEvents(projectEvents(history), missionId);

const history: HistoryEvent[] = [
  { type: "step_started", node: "research", ts: 1 },
  { type: "step_finished", node: "research", signal: "completed", ts: 2 },
  { type: "step_started", node: "script", ts: 3 },
  { type: "step_finished", node: "script", signal: "completed", ts: 4 },
  { type: "step_started", node: "qa", ts: 5 },
  { type: "step_finished", node: "qa", signal: "rejected", ts: 6 },
  { type: "step_started", node: "script", ts: 7 },
  { type: "step_finished", node: "script", signal: "completed", ts: 8 },
  { type: "step_started", node: "qa", ts: 9 },
  { type: "step_finished", node: "qa", signal: "approved", ts: 10 },
  { type: "step_started", node: "visual", ts: 11 },
  { type: "step_finished", node: "visual", signal: "completed", ts: 12 },
  { type: "step_started", node: "assemble", ts: 13 },
  { type: "step_finished", node: "assemble", signal: "completed", ts: 14 },
];

test("projectTimeline: поля сообщения и порядок", () => {
  const msgs = projectTimeline(history, "m1");
  const first = msgs[0];
  // rin работает → сообщение с полным набором полей
  for (const k of ["id", "timestamp", "from", "to", "type", "status", "text", "mission_id"]) {
    assert.ok(k in first, `нет поля ${k}`);
  }
  assert.equal(first.from, "rin");
  assert.equal(first.mission_id, "m1");
  assert.equal(first.id, "m1-0");
  assert.ok(msgs.every((m) => m.timestamp && m.text));
});

test("QA-петля: reject → revision_request к Leo; Leo отвечает как на ревизию; approve → approval к Nova", () => {
  const msgs = projectTimeline(history, "m1");
  const reject = msgs.find((m) => m.type === "revision_request")!;
  assert.equal(reject.from, "zed");
  assert.equal(reject.to, "leo");
  // Leo, начавший после reject, отвечает «Исправил, отправляю повторно.»
  const leoRevision = msgs.find((m) => m.from === "leo" && m.text.includes("Исправил"));
  assert.ok(leoRevision, "нет сообщения-ревизии от Leo");
  const approval = msgs.find((m) => m.type === "approval")!;
  assert.equal(approval.from, "zed");
  assert.equal(approval.to, "nova");
});

test("прогрессивная совместимость: срез событий = срез ленты (синхрон с Live Office)", () => {
  const events = projectEvents(history);
  const full = messagesFromEvents(events, "m1");
  for (let k = 0; k <= events.length; k++) {
    const partial = messagesFromEvents(events.slice(0, k), "m1");
    assert.deepEqual(
      partial.map((m) => m.id),
      full.slice(0, k).map((m) => m.id),
    );
  }
});

test("пустая история безопасна", () => {
  assert.deepEqual(projectTimeline([], "m1"), []);
});
