import type { CardDef, Kind, Level, Mode } from "../data/decks";

/** Baraja sin sesgo (Fisher-Yates) y sin modificar el array original. */
export function shuffle<T>(items: readonly T[]): T[] {
  const out = [...items];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
}

export function eligible(cards: readonly CardDef[], level: Level, mode: Mode): CardDef[] {
  return cards.filter((c) => c.level === level && (c.audience === "any" || c.audience === mode));
}

/** Reparte todas las cartas antes de repetir ninguna. */
export function createDeck(cards: readonly CardDef[]) {
  let pile: CardDef[] = [];
  let lastId: string | undefined;

  return function draw(): CardDef | undefined {
    if (pile.length === 0) {
      pile = shuffle(cards);
      // Evita que la última carta de una vuelta sea la primera de la siguiente.
      if (pile.length > 1 && pile.at(-1)?.id === lastId) pile.reverse();
    }
    const card = pile.pop();
    lastId = card?.id;
    return card;
  };
}

/**
 * Crea un mazo de verdades y otro de retos para un nivel y un modo.
 * Hay que guardar el resultado en el estado de la partida, no crearlo en cada
 * render, y volver a llamar a esta función al cambiar de nivel o de modo.
 */
export function createDecks(
  source: { truths: readonly CardDef[]; dares: readonly CardDef[] },
  level: Level,
  mode: Mode,
): Record<Kind, () => CardDef | undefined> {
  return {
    truth: createDeck(eligible(source.truths, level, mode)),
    dare: createDeck(eligible(source.dares, level, mode)),
  };
}

export function pickOther(players: readonly string[], current: number): string {
  const others = players.filter((_, i) => i !== current);
  const other = others[Math.floor(Math.random() * others.length)];
  if (other === undefined) throw new Error("Hacen falta al menos 2 jugadores");
  return other;
}

export function renderCard(text: string, you: string, other: string): string {
  return text.replace(/\{(you|other)\}/g, (_, k) => (k === "you" ? you : other));
}
