/**
 * Тесты проектов компании (чистые хелперы). Запуск:
 *   node --test --experimental-strip-types src/lib/projects.test.ts
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { buildProjects, filterByProject, humanize, slugify, type StoredProject } from "./projects.ts";
import type { MissionListItem } from "./memory.ts";

function mission(id: string, project_id: string, has_video: boolean, created_at: string): MissionListItem {
  return { mission_id: id, goal: id, factory: "video", status: "completed", created_at, project_id, employees: [], has_video };
}

test("slugify / humanize", () => {
  assert.equal(slugify("Inuvolit Ozon"), "inuvolit-ozon");
  assert.equal(slugify("  Hello, World! "), "hello-world");
  assert.equal(slugify(""), "project");
  assert.equal(humanize("inuvolit-ozon"), "Inuvolit Ozon");
  assert.equal(humanize("default"), "Default");
});

test("filterByProject: all → всё; иначе по project_id; отсутствие → default", () => {
  const items = [mission("m1", "inuvolit-ozon", true, "1"), mission("m2", "default", false, "2")];
  assert.equal(filterByProject(items, "all").length, 2);
  assert.deepEqual(filterByProject(items, "inuvolit-ozon").map((m) => m.mission_id), ["m1"]);
  assert.deepEqual(filterByProject(items, "default").map((m) => m.mission_id), ["m2"]);
});

test("buildProjects: файлы + миссии + default, статистика и last_activity", () => {
  const stored: StoredProject[] = [{ id: "inuvolit-ozon", name: "Inuvolit Ozon", created_at: "2026-07-10T09:00:00Z" }];
  const missions = [
    mission("m1", "inuvolit-ozon", true, "2026-07-10T12:00:00Z"),
    mission("m2", "inuvolit-ozon", false, "2026-07-10T10:00:00Z"),
    mission("m3", "default", true, "2026-07-10T08:00:00Z"),
  ];
  const projects = buildProjects(stored, missions);
  const ip = projects.find((p) => p.id === "inuvolit-ozon")!;
  assert.equal(ip.name, "Inuvolit Ozon");
  assert.deepEqual(ip.stats, { missions: 2, videos: 1 });
  assert.equal(ip.last_activity, "2026-07-10T12:00:00Z");
  // default всегда есть, со своей миссией
  const dp = projects.find((p) => p.id === "default")!;
  assert.equal(dp.stats.missions, 1);
  // свежие сверху
  assert.equal(projects[0].id, "inuvolit-ozon");
});

test("buildProjects: проект только из миссии (без project.json)", () => {
  const projects = buildProjects([], [mission("m1", "adhoc-brand", false, "1")]);
  const ids = projects.map((p) => p.id);
  assert.ok(ids.includes("adhoc-brand"));
  assert.ok(ids.includes("default"));
});
