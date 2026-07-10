/**
 * Тесты журнала коммуникации (чистые хелперы). Запуск:
 *   node --test --experimental-strip-types src/lib/conversations.test.ts
 */

import { test } from "node:test";
import assert from "node:assert/strict";

import { employeeName, groupMessages, messageIcon, type ConversationMessage } from "./conversations.ts";

function msg(from: string, to: string, type: string, message: string): ConversationMessage {
  return { timestamp: "2026-07-10T12:00:00Z", from, to, type, message };
}

test("employeeName / messageIcon", () => {
  assert.equal(employeeName("rin"), "Rin");
  assert.equal(employeeName("ceo"), "CEO");
  assert.equal(employeeName("unknown"), "Unknown");
  assert.equal(messageIcon("leo"), "✍️");
  assert.equal(messageIcon("zed"), "✅");
  assert.equal(messageIcon("mystery"), "💬");
});

test("groupMessages: подряд идущие от одного отправителя — в одну группу", () => {
  const messages = [
    msg("rin", "leo", "handoff", "Исследование готово"),
    msg("leo", "zed", "review_request", "Сценарий готов"),
    msg("zed", "leo", "revision_request", "Нужна доработка"),
    msg("leo", "zed", "review_request", "Исправил"),
  ];
  const groups = groupMessages(messages);
  assert.deepEqual(
    groups.map((g) => [g.from, g.name, g.icon, g.messages.length]),
    [
      ["rin", "Rin", "🔎", 1],
      ["leo", "Leo", "✍️", 1],
      ["zed", "Zed", "✅", 1],
      ["leo", "Leo", "✍️", 1],
    ],
  );
});

test("groupMessages: слияние соседних одного автора", () => {
  const groups = groupMessages([
    msg("mia", "ceo", "production_handoff", "Собираю"),
    msg("mia", "ceo", "completed", "Готово"),
  ]);
  assert.equal(groups.length, 1);
  assert.equal(groups[0].messages.length, 2);
  assert.deepEqual(groupMessages([]), []);
});
