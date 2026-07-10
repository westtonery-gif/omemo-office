/**
 * Тесты чтения истории компании (чистые хелперы). Запуск без новых зависимостей:
 *   node --test --experimental-strip-types src/lib/memory.test.ts
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { sortMissions, toListItem, videoUri, relativeTime, type MissionMemory } from "./memory.ts";

const withVideo: MissionMemory = {
  mission_id: "m1",
  created_at: "2026-07-10T12:00:00+00:00",
  goal: "TikTok видео про кофе",
  factory: "video",
  status: "completed",
  employees: ["Rin", "Leo", "Zed", "Nova", "Mia"],
  artifacts: [
    { kind: "script-draft", uri: null, created_by: "Leo" },
    { kind: "video", uri: "/api/media/m1/final_video.mp4", created_by: "Mia" },
  ],
  metadata: { revisions: 1, qa_result: "approved" },
};

const noVideo: MissionMemory = {
  mission_id: "m0",
  created_at: "2026-07-10T09:00:00+00:00",
  goal: "старая миссия",
  factory: "video",
  status: "completed",
  employees: ["Rin", "Leo"],
  artifacts: [{ kind: "script-draft", uri: null, created_by: "Leo" }],
};

test("videoUri находит video-артефакт (media_ref)", () => {
  assert.equal(videoUri(withVideo), "/api/media/m1/final_video.mp4");
  assert.equal(videoUri(noVideo), null);
});

test("toListItem: компактный элемент истории + has_video", () => {
  const item = toListItem(withVideo);
  assert.equal(item.mission_id, "m1");
  assert.equal(item.goal, "TikTok видео про кофе");
  assert.equal(item.has_video, true);
  assert.deepEqual(item.employees, ["Rin", "Leo", "Zed", "Nova", "Mia"]);
  assert.equal(toListItem(noVideo).has_video, false);
});

test("sortMissions: список, свежие сверху (история API)", () => {
  const sorted = sortMissions([noVideo, withVideo]);
  assert.deepEqual(
    sorted.map((m) => m.mission_id),
    ["m1", "m0"],
  );
});

test("relativeTime по-русски", () => {
  const base = Date.parse("2026-07-10T12:00:00+00:00");
  assert.equal(relativeTime("2026-07-10T11:59:30+00:00", base), "только что");
  assert.equal(relativeTime("2026-07-10T11:30:00+00:00", base), "30 мин назад");
  assert.equal(relativeTime("2026-07-10T10:00:00+00:00", base), "2 ч назад");
  assert.equal(relativeTime("2026-07-08T12:00:00+00:00", base), "2 дн назад");
});
