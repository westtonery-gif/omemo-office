/**
 * Тесты слоя Human → Director (чистая сериализация). Запуск без новых зависимостей:
 *   node --test --experimental-strip-types src/lib/mission.test.ts
 * (Node 24 сам стрипает типы). Файл исключён из tsconfig, чтобы .ts-импорт не ломал build.
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { buildBrief, isSubmittable, orderChips, toCoreGoal, type MissionInput } from "./mission.ts";

test("пустая задача не отправляется", () => {
  assert.equal(isSubmittable(""), false);
  assert.equal(isSubmittable("   "), false);
  assert.equal(isSubmittable("кружка"), true);
  assert.equal(toCoreGoal({ goal: "   " }), undefined);
  assert.equal(toCoreGoal({}), undefined);
});

test("старый запуск работает (строка-цель → brief=product)", () => {
  assert.deepEqual(toCoreGoal({ goal: "Запусти товар на Ozon" }), {
    brief: "Запусти товар на Ozon",
    product: "Запусти товар на Ozon",
    project_id: "default",
  });
});

test("новый payload работает: video constraints доходят до core в brief", () => {
  const input: MissionInput = {
    factory: "video",
    goal: "эко-кружка для кофе",
    constraints: { platform: "tiktok", style: "viral", duration_sec: 15 },
  };
  const brief = buildBrief(input);
  assert.match(brief, /TikTok видео/);
  assert.match(brief, /Цель: эко-кружка для кофе/);
  assert.match(brief, /Стиль: viral/);
  assert.match(brief, /Длина: 15 секунд/);

  const core = toCoreGoal({ ...input });
  assert.ok(core);
  assert.equal(core.product, "эко-кружка для кофе");
  assert.match(core.brief, /TikTok/);
  assert.match(core.brief, /viral/);
  assert.match(core.brief, /15 секунд/);
});

test("не-video фабрика: цель как есть (пока просто передаётся)", () => {
  assert.equal(buildBrief({ factory: "content", goal: "контент-план" }), "контент-план");
});

test("payload содержит project_id (до core), отсутствие → default", () => {
  const withProject = toCoreGoal({ project_id: "inuvolit-ozon", factory: "video", goal: "ролик" });
  assert.ok(withProject);
  assert.equal(withProject.project_id, "inuvolit-ozon");
  // legacy без project_id → default
  assert.equal(toCoreGoal({ goal: "просто цель" })?.project_id, "default");
});

test("чипы заказа для доски", () => {
  assert.deepEqual(
    orderChips({ factory: "video", goal: "x", constraints: { platform: "shorts", style: "expert", duration_sec: 30 } }),
    ["YouTube Shorts", "expert", "30s"],
  );
  assert.deepEqual(orderChips({ factory: "video", goal: "x" }), []);
});
