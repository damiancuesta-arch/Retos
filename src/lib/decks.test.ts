import test from "node:test";
import assert from "node:assert/strict";
import { decks } from "../data/decks.ts";

const cards = [...decks.truths, ...decks.dares];

test("ids únicos", () => {
  assert.equal(new Set(cards.map((c) => c.id)).size, cards.length);
});

test("textos únicos", () => {
  const texts = cards.map((c) => c.text.trim().toLowerCase());
  assert.deepEqual(
    texts.filter((t, i) => texts.indexOf(t) !== i),
    [],
  );
});

test("35 cartas por tipo y nivel", () => {
  for (const level of ["hard", "extreme"] as const) {
    assert.equal(decks.truths.filter((c) => c.level === level).length, 35);
    assert.equal(decks.dares.filter((c) => c.level === level).length, 35);
  }
});

test("solo se usan los marcadores {you} y {other}", () => {
  for (const c of cards) {
    assert.ok(c.text.includes("{you}"), c.id);
    assert.doesNotMatch(c.text.replace(/\{(you|other)\}/g, ""), /[{}]/, c.id);
  }
});
