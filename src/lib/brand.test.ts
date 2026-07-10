/**
 * Тесты бренд-памяти (чистые хелперы). Запуск:
 *   node --test --experimental-strip-types src/lib/brand.test.ts
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { emptyBrand, joinList, normalizeBrand, parseList } from "./brand.ts";

test("emptyBrand: полная схема с дефолтами", () => {
  assert.deepEqual(emptyBrand(), {
    brand_name: "",
    description: "",
    target_audience: [],
    tone: "",
    rules: [],
    successful_patterns: [],
  });
});

test("normalizeBrand: заполняет дефолты, коэрсит списки, отбрасывает лишнее", () => {
  const b = normalizeBrand({ brand_name: "Inuvolit", tone: "friendly", rules: ["не обещать лечение"], junk: 1 });
  assert.equal(b.brand_name, "Inuvolit");
  assert.equal(b.tone, "friendly");
  assert.deepEqual(b.rules, ["не обещать лечение"]);
  assert.deepEqual(b.target_audience, []); // отсутствующий список → []
  assert.ok(!("junk" in b));
  // мусорный вход → пустой дефолт
  assert.deepEqual(normalizeBrand(null), emptyBrand());
});

test("parseList / joinList: textarea ↔ массив", () => {
  assert.deepEqual(parseList("45+\n  активные пенсионеры  \n\n"), ["45+", "активные пенсионеры"]);
  assert.equal(joinList(["a", "b"]), "a\nb");
  assert.deepEqual(parseList(joinList(["не обещать лечение", "без агрессии"])), ["не обещать лечение", "без агрессии"]);
});
