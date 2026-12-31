import type { CardDef, Mode } from "../data/decks";

/** Devuelve el error que hay que mostrar, o undefined si los nombres valen. */
export function checkNames(names: readonly string[], mode: Mode): string | undefined {
  const ready = names.map((name) => name.trim()).filter(Boolean);
  const unique = new Set(ready.map((name) => name.toLocaleLowerCase("es")));
  if (ready.length < (mode === "couple" ? 2 : 3) || unique.size !== ready.length) {
    return mode === "couple"
      ? "Escribe dos nombres distintos."
      : "Escribe al menos tres nombres distintos, sin repetir.";
  }
  if (ready.length !== names.length) return "Quita las filas vacías o rellénalas.";
  return undefined;
}

/** Recorta un nombre para que quepa en la ruleta. */
export function shortName(name: string, max = 9): string {
  const chars = [...name];
  return chars.length > max
    ? `${chars
        .slice(0, max - 1)
        .join("")
        .trimEnd()}…`
    : name;
}

/**
 * Valida las cartas propias guardadas en el móvil. Las de los niveles antiguos
 * (fun, soft y bold) pasan a Hard para que no se pierdan.
 */
export function parseCustomCards(data: unknown): CardDef[] {
  if (!Array.isArray(data)) return [];
  return data.flatMap((item): CardDef[] => {
    if (typeof item !== "object" || item === null) return [];
    const { id, kind, level, audience, text } = item as Record<string, unknown>;
    if (typeof id !== "string" || typeof text !== "string") return [];
    if (kind !== "truth" && kind !== "dare") return [];
    return [
      {
        id,
        kind,
        level: level === "extreme" ? "extreme" : "hard",
        audience: audience === "couple" || audience === "group" ? audience : "any",
        text,
      },
    ];
  });
}
