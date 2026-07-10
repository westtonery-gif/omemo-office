/**
 * Тесты рабочего стола сотрудника (чистая агрегация). Запуск:
 *   node --test --experimental-strip-types src/lib/workspace.test.ts
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { buildWorkspace } from "./workspace.ts";
import { defaultEmployee } from "./employees.ts";
import type { MissionMemory } from "./memory.ts";
import type { Conversation } from "./conversations.ts";

const missions: MissionMemory[] = [
  {
    mission_id: "m1",
    created_at: "2026-07-10T12:00:00Z",
    project_id: "inuvolit-ozon",
    goal: "ролик про суставы",
    factory: "video",
    status: "completed",
    employees: ["Rin", "Leo", "Zed", "Mia"],
    artifacts: [
      { kind: "script-draft", uri: null, created_by: "Leo" },
      { kind: "video", uri: "/api/media/m1/final_video.mp4", created_by: "Mia" },
    ],
  },
];

const conversations: Conversation[] = [
  {
    mission_id: "m1",
    messages: [
      { timestamp: "2026-07-10T12:00:01Z", from: "leo", to: "zed", type: "review_request", message: "Сценарий готов." },
      { timestamp: "2026-07-10T12:00:02Z", from: "zed", to: "leo", type: "revision_request", message: "Нужна доработка." },
    ],
  },
];

test("buildWorkspace: карточка Leo из существующих данных", () => {
  const leoMem = { ...defaultEmployee("leo"), learned_patterns: ["сильный хук"] };
  const ws = buildWorkspace("leo", leoMem, missions, conversations);
  assert.equal(ws.name, "Leo");
  assert.equal(ws.role, "Script Writer");
  assert.deepEqual(ws.missions.map((m) => m.mission_id), ["m1"]); // участвовал
  assert.deepEqual(ws.learned_patterns, ["сильный хук"]);
  // недавние работы — только артефакты Leo (не видео Mia)
  assert.deepEqual(ws.recent_artifacts.map((a) => a.kind), ["script-draft"]);
});

test("buildWorkspace: inbox = TO, outbox = FROM", () => {
  const ws = buildWorkspace("leo", defaultEmployee("leo"), missions, conversations);
  assert.deepEqual(ws.inbox.map((m) => m.type), ["revision_request"]);
  assert.equal(ws.inbox[0].from, "zed");
  assert.equal(ws.inbox[0].mission_id, "m1");
  assert.deepEqual(ws.outbox.map((m) => m.type), ["review_request"]);
  assert.equal(ws.outbox[0].to, "zed");
});

test("buildWorkspace: без данных — пустой рабочий стол", () => {
  const ws = buildWorkspace("nova", defaultEmployee("nova"), [], []);
  assert.equal(ws.name, "Nova");
  assert.equal(ws.role, "Visual Creator");
  assert.deepEqual(ws.missions, []);
  assert.deepEqual(ws.inbox, []);
  assert.deepEqual(ws.outbox, []);
  assert.deepEqual(ws.recent_artifacts, []);
});
