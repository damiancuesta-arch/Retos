import test from "node:test";
import assert from "node:assert/strict";
import { decks, type CardDef } from "../data/decks.ts";
import { createDeck, createDecks, eligible, pickOther, renderCard, shuffle } from "./game.ts";

const card = (id: string, extra: Partial<CardDef> = {}): CardDef => ({
  id,
  kind: "truth",
  level: "hard",
  audience: "any",
  text: "{you}",
  ...extra,
});

test("filtra por nivel y modo", () => {
  const cards = [
    card("any"),
    card("pareja", { audience: "couple" }),
    card("grupo", { audience: "group" }),
    card("extreme", { level: "extreme" }),
  ];
  const ids = (level: "hard" | "extreme", mode: "couple" | "group") =>
    eligible(cards, level, mode).map((c) => c.id);
  assert.deepEqual(ids("hard", "couple"), ["any", "pareja"]);
  assert.deepEqual(ids("hard", "group"), ["any", "grupo"]);
  assert.deepEqual(ids("extreme", "group"), ["extreme"]);
});

test("shuffle conserva los elementos, no toca el original y no tiene sesgo", () => {
  const input = [1, 2, 3];
  const counts = new Map<string, number>();
  for (let i = 0; i < 60_000; i++) {
    const key = shuffle(input).join("");
    counts.set(key, (counts.get(key) ?? 0) + 1);
  }
  assert.deepEqual(input, [1, 2, 3]);
  assert.equal(counts.size, 6);
  for (const n of counts.values()) assert.ok(Math.abs(n - 10_000) < 600, String(n));
});

test("el mazo no repite hasta agotarse ni entre dos vueltas", () => {
  for (let run = 0; run < 200; run++) {
    const cards = ["a", "b", "c"].map((id) => card(id));
    const draw = createDeck(cards);
    let last: string | undefined;
    for (let round = 0; round < 5; round++) {
      const ids = cards.map(() => draw()?.id);
      assert.equal(new Set(ids).size, cards.length);
      assert.notEqual(ids[0], last);
      last = ids.at(-1);
    }
  }
});

test("un mazo vacío devuelve undefined y uno de una carta la repite", () => {
  assert.equal(createDeck([])(), undefined);
  const draw = createDeck([card("a")]);
  assert.equal(draw()?.id, "a");
  assert.equal(draw()?.id, "a");
});

test("partida completa en cada modo y nivel, con mazos independientes", () => {
  for (const mode of ["couple", "group"] as const) {
    for (const level of ["hard", "extreme"] as const) {
      const game = createDecks(decks, level, mode);
      for (const [kind, source] of [
        ["truth", decks.truths],
        ["dare", decks.dares],
      ] as const) {
        const expected = eligible(source, level, mode)
          .map((c) => c.id)
          .sort();
        const seen = expected.map(() => {
          const c = game[kind]();
          assert.ok(c);
          assert.equal(c.kind, kind);
          assert.doesNotMatch(renderCard(c.text, "Ana", "Luis"), /[{}]/);
          return c.id;
        });
        assert.deepEqual(seen.sort(), expected);
      }
    }
  }
});

test("sustituye todos los nombres literalmente", () => {
  assert.equal(renderCard("{you} y {other}, {you}", "$&", "{you}"), "$& y {you}, $&");
});

test("pickOther nunca elige a quien juega, aunque haya nombres repetidos", () => {
  for (let i = 0; i < 100; i++) assert.notEqual(pickOther(["Ana", "Luis", "Eva"], 1), "Luis");
  assert.equal(pickOther(["Ana", "Ana"], 0), "Ana");
});

test("pickOther falla con menos de 2 jugadores", () => {
  assert.throws(() => pickOther([], 0), /al menos 2 jugadores/);
  assert.throws(() => pickOther(["Ana"], 0), /al menos 2 jugadores/);
});
