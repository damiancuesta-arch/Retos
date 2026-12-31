import test from "node:test";
import assert from "node:assert/strict";
import { checkNames, parseCustomCards, shortName } from "./setup.ts";

test("valida los nombres en cada modo", () => {
  assert.equal(checkNames(["Ana", "Luis"], "couple"), undefined);
  assert.match(checkNames(["Ana", " ana "], "couple") ?? "", /dos nombres distintos/);
  assert.match(checkNames(["Ana", "Luis", ""], "group") ?? "", /al menos tres/);
  assert.match(checkNames(["Ana", "Luis", "Eva", ""], "group") ?? "", /filas vacías/);
});

test("recorta los nombres largos con puntos suspensivos", () => {
  assert.equal(shortName("Guadalupe"), "Guadalupe");
  assert.equal(shortName("Maximiliano"), "Maximili…");
});

test("conserva las cartas propias antiguas y descarta datos rotos", () => {
  const base = { id: "c-1", kind: "truth", audience: "couple", text: "{you}, hola" };
  assert.deepEqual(
    parseCustomCards([
      { ...base, level: "fun" },
      { ...base, level: "extreme" },
    ]).map((c) => c.level),
    ["hard", "extreme"],
  );
  assert.deepEqual(parseCustomCards([null, 3, { ...base, kind: "x" }, { id: "c-2" }]), []);
  assert.deepEqual(parseCustomCards({ no: "lista" }), []);
});
