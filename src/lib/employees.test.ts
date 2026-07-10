/**
 * Тесты памяти сотрудников (чистые хелперы + данные карточки для вкладки «Команда»).
 *   node --test --experimental-strip-types src/lib/employees.test.ts
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { defaultEmployee, employeeCard, employeeName, normalizeEmployee, EMPLOYEE_ROSTER } from "./employees.ts";

test("defaultEmployee: роль по ростеру + пустые списки", () => {
  const leo = defaultEmployee("leo");
  assert.equal(leo.role, "Script Writer");
  assert.deepEqual(leo.learned_patterns, []);
  assert.deepEqual(leo.mistakes, []);
  assert.equal(employeeName("nova"), "Nova");
});

test("normalizeEmployee: коэрсит списки, держит id, дефолт роли", () => {
  const zed = normalizeEmployee("zed", { learned_patterns: ["строгий к хукам"], mistakes: ["слабый CTA"], junk: 1 });
  assert.equal(zed.employee_id, "zed");
  assert.equal(zed.role, "QA Agent");
  assert.deepEqual(zed.learned_patterns, ["строгий к хукам"]);
  assert.deepEqual(zed.mistakes, ["слабый CTA"]);
  assert.ok(!("junk" in zed));
  assert.deepEqual(normalizeEmployee("mia", null), defaultEmployee("mia"));
});

test("employeeCard: данные для рендера вкладки «Команда»", () => {
  const card = employeeCard({
    employee_id: "leo",
    role: "Script Writer",
    learned_patterns: ["сильный хук", "чёткий CTA"],
    mistakes: [],
    preferences: [],
    updated_at: "",
  });
  assert.equal(card.name, "Leo");
  assert.equal(card.role, "Script Writer");
  assert.equal(card.patternCount, 2);
  assert.deepEqual(card.learned, ["сильный хук", "чёткий CTA"]);
});

test("ростер команды — leo/zed/nova/mia", () => {
  assert.deepEqual([...EMPLOYEE_ROSTER], ["leo", "zed", "nova", "mia"]);
});
