import { useEffect, useMemo, useRef, useState } from "react";
import { ChevronLeft, Crown, Plus, Sparkles, Trash2, X } from "lucide-react";
import {
  DECK,
  LEVELS,
  NEVER_HAVE_I,
  fillCard,
  type CardDef,
  type Kind,
  type Level,
  type Mode,
} from "@/data/decks";

type Player = { id: string; name: string; score: number };
type Screen = "home" | "players" | "level" | "wheel" | "pick" | "card" | "crown" | "never" | "custom";

type CustomCard = {
  id: string;
  kind: Kind;
  level: Level;
  audience: "any" | Mode;
  text: string;
};

const CUSTOM_KEY = "vor-custom-cards";

function uid() {
  return Math.random().toString(36).slice(2, 10);
}

function polar(cx: number, cy: number, r: number, deg: number) {
  const rad = ((deg - 90) * Math.PI) / 180;
  return [cx + r * Math.cos(rad), cy + r * Math.sin(rad)] as const;
}

function slicePath(cx: number, cy: number, r: number, start: number, end: number) {
  const [x1, y1] = polar(cx, cy, r, start);
  const [x2, y2] = polar(cx, cy, r, end);
  const large = end - start > 180 ? 1 : 0;
  return `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`;
}

const WHEEL_COLORS = ["#e11d78", "#1d4ed8", "#c026d3", "#0284c7", "#be185d", "#1e3a8a", "#db2777", "#0369a1"];

export function TodApp() {
  const [screen, setScreen] = useState<Screen>("home");
  const [mode, setMode] = useState<Mode>("couple");
  const [level, setLevel] = useState<Level>("fun");
  const [names, setNames] = useState<string[]>(["", ""]);
  const [players, setPlayers] = useState<Player[]>([]);
  const [currentId, setCurrentId] = useState<string | null>(null);
  const [drawn, setDrawn] = useState<{ id: string; kind: Kind; text: string } | null>(null);
  const [swapped, setSwapped] = useState(false);
  const [used, setUsed] = useState<string[]>([]);
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [custom, setCustom] = useState<CustomCard[]>([]);
  const [customReady, setCustomReady] = useState(false);
  const [draftKind, setDraftKind] = useState<Kind>("truth");
  const [draftText, setDraftText] = useState("");
  const [neverIndex, setNeverIndex] = useState(0);
  const [error, setError] = useState("");
  const pendingIndex = useRef(0);
  const lastIndex = useRef(-1);
  const spinningRef = useRef(false);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(CUSTOM_KEY);
      if (raw) setCustom(JSON.parse(raw) as CustomCard[]);
    } catch {
      /* ignore broken local data */
    }
    setCustomReady(true);
  }, []);

  useEffect(() => {
    if (!customReady) return;
    localStorage.setItem(CUSTOM_KEY, JSON.stringify(custom));
  }, [custom, customReady]);

  const pool = useMemo(() => {
    const all: CardDef[] = [
      ...DECK,
      ...custom.map((card) => ({
        id: card.id,
        kind: card.kind,
        level: card.level,
        audience: card.audience,
        text: card.text,
      })),
    ];
    return all.filter(
      (card) => card.level === level && (card.audience === "any" || card.audience === mode),
    );
  }, [custom, level, mode]);

  const current = players.find((player) => player.id === currentId) ?? null;

  function openMode(next: Mode) {
    setMode(next);
    setNames(next === "couple" ? ["", ""] : ["", "", ""]);
    setError("");
    setScreen("players");
  }

  function startLevel(next: Level) {
    const ready = names.map((name) => name.trim()).filter(Boolean);
    const unique = new Set(ready.map((name) => name.toLocaleLowerCase("es")));
    const min = mode === "couple" ? 2 : 3;
    if (ready.length < min || unique.size !== ready.length) {
      setError(mode === "couple" ? "Hacen falta dos nombres distintos." : "Hacen falta al menos tres nombres distintos.");
      setScreen("players");
      return;
    }
    setLevel(next);
    setPlayers(ready.map((name) => ({ id: uid(), name, score: 0 })));
    setUsed([]);
    setDrawn(null);
    setCurrentId(null);
    lastIndex.current = -1;
    setScreen("wheel");
  }

  function otherName(youId: string) {
    const rest = players.filter((player) => player.id !== youId);
    if (rest.length === 0) return "alguien";
    return rest[Math.floor(Math.random() * rest.length)]!.name;
  }

  function draw(kind: Kind, avoid: string[] = []) {
    if (!current) return;
    const matching = pool.filter((card) => card.kind === kind);
    if (matching.length === 0) return;
    let nextUsed = used;
    let options = matching.filter((card) => !used.includes(card.id) && !avoid.includes(card.id));
    if (options.length === 0) {
      nextUsed = used.filter((id) => !matching.some((card) => card.id === id));
      options = matching.filter((card) => !nextUsed.includes(card.id) && !avoid.includes(card.id));
    }
    if (options.length === 0) return;
    const card = options[Math.floor(Math.random() * options.length)]!;
    setUsed([...nextUsed, card.id]);
    setDrawn({
      id: card.id,
      kind,
      text: fillCard(card.text, current.name, otherName(current.id)),
    });
    setScreen("card");
  }

  function spin() {
    if (spinning || players.length === 0) return;
    const count = players.length;
    let index = Math.floor(Math.random() * count);
    if (count > 1 && index === lastIndex.current) index = (index + 1) % count;
    pendingIndex.current = index;
    const slice = 360 / count;
    const center = index * slice + slice / 2;
    const currentMod = ((rotation % 360) + 360) % 360;
    const desired = (360 - center) % 360;
    let delta = desired - currentMod;
    if (delta < 0) delta += 360;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    delta += reduced ? 0 : 360 * 5;
    spinningRef.current = true;
    setSpinning(true);
    setRotation((value) => value + delta);
    if (reduced) finishSpin();
  }

  function finishSpin() {
    if (!spinningRef.current) return;
    spinningRef.current = false;
    const player = players[pendingIndex.current];
    if (!player) return;
    lastIndex.current = pendingIndex.current;
    setCurrentId(player.id);
    setSwapped(false);
    setSpinning(false);
    setScreen("pick");
  }

  function score(points: number) {
    if (!currentId) return;
    if (points) {
      setPlayers((prev) =>
        prev.map((player) => (player.id === currentId ? { ...player, score: player.score + points } : player)),
      );
    }
    setDrawn(null);
    setScreen("wheel");
  }

  function saveCustom() {
    const text = draftText.trim();
    if (text.length < 8) {
      setError("Escribe al menos una frase corta.");
      return;
    }
    setCustom((prev) => [
      { id: `c-${uid()}`, kind: draftKind, level, audience: mode, text },
      ...prev,
    ]);
    setDraftText("");
    setError("");
  }

  const winners = [...players].sort((a, b) => b.score - a.score);
  const top = winners[0]?.score ?? 0;
  const crowned = winners.filter((player) => player.score === top && top > 0);

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-[480px] flex-col bg-paper text-ink shadow-2xl">
      {screen === "home" ? (
        <Home onCouple={() => openMode("couple")} onGroup={() => openMode("group")} onNever={() => setScreen("never")} />
      ) : screen === "never" ? (
        <Never
          index={neverIndex}
          onBack={() => setScreen("home")}
          onNext={() => setNeverIndex((value) => (value + 1) % NEVER_HAVE_I.length)}
        />
      ) : (
        <div className="flex min-h-dvh flex-col">
          <header
            className="flex items-center gap-3 px-4 pt-[max(0.75rem,env(safe-area-inset-top))] pb-3 text-white"
            style={{
              background:
                mode === "couple"
                  ? "linear-gradient(160deg, var(--color-pair-a), var(--color-pair-b))"
                  : "linear-gradient(160deg, var(--color-group-a), var(--color-group-b))",
            }}
          >
            <button
              type="button"
              aria-label="Volver"
              onClick={() => {
                setError("");
                if (screen === "players") setScreen("home");
                else if (screen === "level") setScreen("players");
                else if (screen === "custom") setScreen("level");
                else if (screen === "wheel" || screen === "crown") setScreen("level");
                else if (screen === "pick") setScreen("wheel");
                else setScreen("pick");
              }}
              className="grid size-11 place-items-center rounded-full bg-white/15"
            >
              <ChevronLeft className="size-6" />
            </button>
            <div className="min-w-0 flex-1">
              <p className="font-display text-lg leading-none tracking-wide uppercase">
                {mode === "couple" ? "Versión pareja" : "Versión grupal"}
              </p>
              <p className="truncate text-sm text-white/80">{LEVELS.find((item) => item.id === level)?.title}</p>
            </div>
            {players.length > 0 && screen !== "players" && screen !== "level" && (
              <button type="button" onClick={() => setScreen("crown")} className="text-sm font-semibold underline-offset-2">
                Cerrar
              </button>
            )}
          </header>

          {players.length > 0 && !["players", "level", "custom"].includes(screen) && (
            <ol className="flex gap-2 overflow-x-auto px-4 py-3">
              {players.map((player) => (
                <li
                  key={player.id}
                  className={
                    "shrink-0 rounded-full px-3 py-1.5 text-sm font-semibold " +
                    (player.id === currentId ? "bg-ink text-white" : "bg-white text-ink")
                  }
                >
                  {player.name} · {player.score}
                </li>
              ))}
            </ol>
          )}

          <div className="flex flex-1 flex-col px-4 pb-[max(1.25rem,env(safe-area-inset-bottom))]">
            {screen === "players" && (
              <Players
                mode={mode}
                names={names}
                error={error}
                onChange={(index, value) => {
                  setError("");
                  setNames((prev) => prev.map((name, i) => (i === index ? value : name)));
                }}
                onAdd={() => names.length < 8 && setNames((prev) => [...prev, ""])}
                onRemove={(index) => setNames((prev) => prev.filter((_, i) => i !== index))}
                onNext={() => {
                  const ready = names.map((name) => name.trim()).filter(Boolean);
                  const unique = new Set(ready.map((name) => name.toLocaleLowerCase("es")));
                  const min = mode === "couple" ? 2 : 3;
                  if (ready.length < min || unique.size !== ready.length || ready.length !== names.filter((n) => n.trim()).length) {
                    setError(
                      mode === "couple"
                        ? "Escribe dos nombres distintos."
                        : "Escribe al menos tres nombres distintos, sin repetir.",
                    );
                    return;
                  }
                  if (names.some((name) => !name.trim())) {
                    setError("Quita las filas vacías o rellénalas.");
                    return;
                  }
                  setError("");
                  setScreen("level");
                }}
              />
            )}

            {screen === "level" && (
              <LevelPick
                onPick={startLevel}
                onCustom={() => {
                  setError("");
                  setScreen("custom");
                }}
              />
            )}

            {screen === "custom" && (
              <CustomEditor
                level={level}
                cards={custom.filter((card) => card.audience === mode || card.audience === "any")}
                kind={draftKind}
                text={draftText}
                error={error}
                onLevel={setLevel}
                onKind={setDraftKind}
                onText={(value) => {
                  setError("");
                  setDraftText(value);
                }}
                onSave={saveCustom}
                onDelete={(id) => setCustom((prev) => prev.filter((card) => card.id !== id))}
              />
            )}

            {screen === "wheel" && (
              <Wheel
                players={players}
                rotation={rotation}
                spinning={spinning}
                onSpin={spin}
                onSpun={finishSpin}
              />
            )}

            {screen === "pick" && current && (
              <Pick
                name={current.name}
                onTruth={() => draw("truth")}
                onDare={() => draw("dare")}
                onRandom={() => draw(Math.random() < 0.5 ? "truth" : "dare")}
              />
            )}

            {screen === "card" && drawn && current && (
              <CardView
                kind={drawn.kind}
                text={drawn.text}
                swapped={swapped}
                onDone={() => score(drawn.kind === "truth" ? 1 : 2)}
                onPass={() => score(0)}
                onSwap={() => {
                  setSwapped(true);
                  draw(drawn.kind, [drawn.id]);
                }}
              />
            )}

            {screen === "crown" && <CrownView players={players} crowned={crowned} onAgain={() => setScreen("wheel")} onHome={() => setScreen("home")} />}
          </div>
        </div>
      )}
    </div>
  );
}

function Home({
  onCouple,
  onGroup,
  onNever,
}: {
  onCouple: () => void;
  onGroup: () => void;
  onNever: () => void;
}) {
  return (
    <div className="relative flex min-h-dvh flex-col overflow-x-hidden">
      <button
        type="button"
        onClick={onCouple}
        className="relative flex flex-1 flex-col items-center justify-center px-6 text-white"
        style={{ background: "linear-gradient(180deg, #a21caf 0%, #e11d78 100%)" }}
      >
        <span className="font-display shadow-pair text-center text-7xl leading-[0.86] font-bold tracking-wide uppercase">
          Versión
          <br />
          pareja
        </span>
      </button>

      <div className="pointer-events-none absolute inset-x-0 top-1/2 z-10 -translate-y-1/2">
        <div className="w-full bg-banner py-3 text-center text-white shadow-lg" style={{ transform: "skewX(-16deg)" }}>
          <span className="inline-block font-display text-3xl font-semibold tracking-wide" style={{ transform: "skewX(16deg)" }}>
            ¿Verdad o reto?
          </span>
        </div>
      </div>

      <div className="relative flex flex-1 flex-col" style={{ background: "linear-gradient(180deg, #2563eb 0%, #38bdf8 100%)" }}>
        <button type="button" onClick={onGroup} className="flex flex-1 flex-col items-center justify-center px-6 pb-24 text-white">
          <span className="font-display shadow-group text-center text-7xl leading-[0.86] font-bold tracking-wide uppercase">
            Versión
            <br />
            grupal
          </span>
        </button>
        <button
          type="button"
          onClick={onNever}
          className="absolute inset-x-6 bottom-[max(1.25rem,env(safe-area-inset-bottom))] flex h-12 items-center justify-center gap-2 rounded-xl bg-banner px-4 text-base font-semibold text-white"
        >
          <Sparkles className="size-4" />
          Descubre nuestro nuevo juego
        </button>
      </div>
    </div>
  );
}

function Players({
  mode,
  names,
  error,
  onChange,
  onAdd,
  onRemove,
  onNext,
}: {
  mode: Mode;
  names: string[];
  error: string;
  onChange: (index: number, value: string) => void;
  onAdd: () => void;
  onRemove: (index: number) => void;
  onNext: () => void;
}) {
  return (
    <section className="rise flex flex-1 flex-col pt-4">
      <h1 className="font-display text-4xl leading-none uppercase">¿Quién juega?</h1>
      <p className="mt-2 text-muted">
        {mode === "couple" ? "Dos nombres. Un móvil para los dos." : "De tres a ocho. El móvil se queda en el centro."}
      </p>
      <div className="mt-6 flex flex-col gap-3">
        {names.map((name, index) => (
          <div key={index} className="flex gap-2">
            <input
              value={name}
              maxLength={18}
              autoComplete="off"
              placeholder={mode === "couple" ? (index === 0 ? "Tu nombre" : "Su nombre") : `Jugador ${index + 1}`}
              onChange={(event) => onChange(index, event.target.value)}
              className="h-14 min-w-0 flex-1 rounded-2xl border border-line bg-white px-4 text-lg outline-none focus:border-ink"
            />
            {mode === "group" && names.length > 3 && (
              <button type="button" aria-label="Quitar" onClick={() => onRemove(index)} className="grid size-14 place-items-center rounded-2xl bg-white">
                <Trash2 className="size-5" />
              </button>
            )}
          </div>
        ))}
      </div>
      {mode === "group" && names.length < 8 && (
        <button type="button" onClick={onAdd} className="mt-3 flex h-12 items-center justify-center gap-2 rounded-2xl border border-dashed border-line font-semibold">
          <Plus className="size-4" />
          Añadir jugador
        </button>
      )}
      {error && <p className="mt-3 text-sm font-medium text-pair-b">{error}</p>}
      <button type="button" onClick={onNext} className="mt-auto h-14 rounded-2xl bg-ink text-lg font-semibold text-white">
        Elegir nivel
      </button>
    </section>
  );
}

function LevelPick({ onPick, onCustom }: { onPick: (level: Level) => void; onCustom: () => void }) {
  return (
    <section className="rise flex flex-1 flex-col pt-4">
      <h1 className="font-display text-4xl leading-none uppercase">El nivel de la noche</h1>
      <p className="mt-2 text-muted">Esta versión llega hasta el coqueteo. Nada explícito.</p>
      <div className="mt-6 flex flex-col gap-3">
        {LEVELS.map((item, index) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onPick(item.id)}
            className="rounded-3xl px-5 py-5 text-left text-white"
            style={{
              background:
                index === 0
                  ? "linear-gradient(135deg, #7c3aed, #db2777)"
                  : index === 1
                    ? "linear-gradient(135deg, #2563eb, #38bdf8)"
                    : "linear-gradient(135deg, #9d174d, #e11d78)",
            }}
          >
            <span className="font-display text-3xl tracking-wide uppercase">{item.title}</span>
            <span className="mt-1 block text-sm text-white/85">{item.line}</span>
          </button>
        ))}
      </div>
      <button type="button" onClick={onCustom} className="mt-4 h-12 rounded-2xl bg-white font-semibold">
        Escribir vuestras cartas
      </button>
    </section>
  );
}

function CustomEditor({
  level,
  cards,
  kind,
  text,
  error,
  onLevel,
  onKind,
  onText,
  onSave,
  onDelete,
}: {
  level: Level;
  cards: CustomCard[];
  kind: Kind;
  text: string;
  error: string;
  onLevel: (level: Level) => void;
  onKind: (kind: Kind) => void;
  onText: (value: string) => void;
  onSave: () => void;
  onDelete: (id: string) => void;
}) {
  const visible = cards.filter((card) => card.level === level);
  return (
    <section className="rise flex flex-1 flex-col pt-4">
      <h1 className="font-display text-4xl leading-none uppercase">Vuestras cartas</h1>
      <p className="mt-2 text-muted">Usa {"{you}"} para quien juega y {"{other}"} para otra persona. Se guardan en este móvil.</p>
      <div className="mt-4 grid grid-cols-3 gap-2">
        {LEVELS.map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => onLevel(item.id)}
            className={"h-11 rounded-2xl text-sm font-semibold " + (level === item.id ? "bg-ink text-white" : "bg-white")}
          >
            {item.title}
          </button>
        ))}
      </div>
      <div className="mt-2 grid grid-cols-2 gap-2">
        {(["truth", "dare"] as Kind[]).map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => onKind(item)}
            className={"h-12 rounded-2xl font-semibold " + (kind === item ? "bg-ink text-white" : "bg-white")}
          >
            {item === "truth" ? "Verdad" : "Reto"}
          </button>
        ))}
      </div>
      <textarea
        value={text}
        onChange={(event) => onText(event.target.value)}
        maxLength={180}
        rows={3}
        placeholder="{you}, cuenta algo que casi nunca cuentas."
        className="mt-3 rounded-2xl border border-line bg-white p-4 outline-none focus:border-ink"
      />
      {error && <p className="mt-2 text-sm font-medium text-pair-b">{error}</p>}
      <button type="button" onClick={onSave} className="mt-3 h-12 rounded-2xl bg-ink font-semibold text-white">
        Guardar carta
      </button>
      <ul className="mt-5 flex flex-col gap-2">
        {visible.map((card) => (
          <li key={card.id} className="flex items-start gap-2 rounded-2xl bg-white p-3">
            <p className="flex-1 text-sm">
              <span className="font-semibold">{card.kind === "truth" ? "Verdad" : "Reto"}. </span>
              {card.text}
            </p>
            <button type="button" aria-label="Borrar carta" onClick={() => onDelete(card.id)} className="grid size-9 place-items-center">
              <X className="size-4" />
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

function Wheel({
  players,
  rotation,
  spinning,
  onSpin,
  onSpun,
}: {
  players: Player[];
  rotation: number;
  spinning: boolean;
  onSpin: () => void;
  onSpun: () => void;
}) {
  const slice = 360 / players.length;
  return (
    <section className="rise flex flex-1 flex-col items-center pt-2">
      <h1 className="font-display text-center text-4xl leading-none uppercase">Gira la ruleta</h1>
      <p className="mt-2 text-center text-muted">Señala a quien elige verdad o reto.</p>
      <div className="relative mt-6 w-full max-w-[320px]">
        <div className="absolute top-0 left-1/2 z-10 -translate-x-1/2">
          <div className="size-0 border-x-[12px] border-t-[22px] border-x-transparent border-t-ink" />
        </div>
        <svg
          viewBox="0 0 100 100"
          className="wheel-spin aspect-square w-full drop-shadow-xl"
          style={{
            transform: `rotate(${rotation}deg)`,
            transition: spinning ? "transform 3.6s cubic-bezier(0.12, 0.72, 0.08, 1)" : "none",
          }}
          onTransitionEnd={(event) => {
            if (event.propertyName === "transform") onSpun();
          }}
        >
          {players.map((player, index) => {
            const start = index * slice;
            const end = start + slice;
            const [lx, ly] = polar(50, 50, 32, start + slice / 2);
            return (
              <g key={player.id}>
                <path d={slicePath(50, 50, 48, start, end)} fill={WHEEL_COLORS[index % WHEEL_COLORS.length]} />
                <text
                  x={lx}
                  y={ly}
                  fill="white"
                  fontSize={players.length > 6 ? 3.4 : 4.2}
                  fontFamily="Outfit, sans-serif"
                  fontWeight={700}
                  textAnchor="middle"
                  dominantBaseline="middle"
                >
                  {player.name.slice(0, 9)}
                </text>
              </g>
            );
          })}
          <circle cx="50" cy="50" r="7" fill="#0f172a" />
        </svg>
      </div>
      <button type="button" disabled={spinning} onClick={onSpin} className="mt-auto h-14 w-full rounded-2xl bg-ink text-lg font-semibold text-white disabled:opacity-50">
        {spinning ? "Girando…" : "Girar"}
      </button>
    </section>
  );
}

function Pick({
  name,
  onTruth,
  onDare,
  onRandom,
}: {
  name: string;
  onTruth: () => void;
  onDare: () => void;
  onRandom: () => void;
}) {
  return (
    <section className="rise flex flex-1 flex-col pt-6">
      <p className="text-center text-sm font-semibold tracking-wide text-muted uppercase">Le toca a</p>
      <h1 className="mt-1 text-center font-display text-5xl leading-none uppercase">{name}</h1>
      <p className="mt-3 text-center text-lg">¿Verdad o reto?</p>
      <div className="mt-8 grid flex-1 grid-cols-1 content-center gap-3">
        <button type="button" onClick={onTruth} className="h-24 rounded-3xl bg-group-a text-2xl font-semibold text-white">
          Verdad
          <span className="mt-1 block text-sm font-medium text-white/80">1 punto</span>
        </button>
        <button
          type="button"
          onClick={onDare}
          className="h-24 rounded-3xl text-2xl font-semibold text-white"
          style={{ background: "linear-gradient(135deg, #c026d3, #e11d78)" }}
        >
          Reto
          <span className="mt-1 block text-sm font-medium text-white/80">2 puntos</span>
        </button>
      </div>
      <button type="button" onClick={onRandom} className="mt-4 h-12 rounded-2xl bg-white font-semibold">
        Que decida la suerte
      </button>
    </section>
  );
}

function CardView({
  kind,
  text,
  swapped,
  onDone,
  onPass,
  onSwap,
}: {
  kind: Kind;
  text: string;
  swapped: boolean;
  onDone: () => void;
  onPass: () => void;
  onSwap: () => void;
}) {
  return (
    <section className="rise flex flex-1 flex-col pt-4">
      <p className="font-display text-2xl tracking-wide uppercase">{kind === "truth" ? "Verdad" : "Reto"}</p>
      <article className="mt-4 flex flex-1 items-center rounded-[2rem] bg-white p-6 shadow-sm">
        <p className="text-2xl leading-snug font-medium">{text}</p>
      </article>
      <div className="mt-4 grid grid-cols-2 gap-2">
        <button type="button" onClick={onDone} className="h-14 rounded-2xl bg-ink font-semibold text-white">
          Hecho
        </button>
        <button type="button" onClick={onPass} className="h-14 rounded-2xl bg-white font-semibold">
          Paso
        </button>
      </div>
      <button type="button" disabled={swapped} onClick={onSwap} className="mt-2 h-12 rounded-2xl font-semibold text-muted disabled:opacity-40">
        {swapped ? "Ya cambiaste esta carta" : "Otra carta"}
      </button>
    </section>
  );
}

function CrownView({
  players,
  crowned,
  onAgain,
  onHome,
}: {
  players: Player[];
  crowned: Player[];
  onAgain: () => void;
  onHome: () => void;
}) {
  const title =
    crowned.length === 0 ? "Nadie suma todavía" : crowned.length === 1 ? crowned[0]!.name : crowned.map((player) => player.name).join(" y ");
  return (
    <section className="rise flex flex-1 flex-col items-center pt-8 text-center">
      <Crown className="size-14 text-pair-b" />
      <h1 className="mt-4 font-display text-5xl leading-none uppercase">{title}</h1>
      <p className="mt-3 text-muted">{crowned.length ? "Se lleva la corona de la noche." : "Girad un poco más antes de coronar a alguien."}</p>
      <ol className="mt-8 w-full">
        {players
          .slice()
          .sort((a, b) => b.score - a.score)
          .map((player) => (
            <li key={player.id} className="flex items-center justify-between border-b border-line py-3 text-lg">
              <span className="font-semibold">{player.name}</span>
              <span>{player.score}</span>
            </li>
          ))}
      </ol>
      <button type="button" onClick={onAgain} className="mt-auto h-14 w-full rounded-2xl bg-ink font-semibold text-white">
        Seguir jugando
      </button>
      <button type="button" onClick={onHome} className="mt-2 h-12 w-full font-semibold text-muted">
        Volver al inicio
      </button>
    </section>
  );
}

function Never({ index, onBack, onNext }: { index: number; onBack: () => void; onNext: () => void }) {
  return (
    <section className="flex min-h-dvh flex-col bg-banner px-5 pt-[max(1rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))] text-white">
      <button type="button" onClick={onBack} className="grid size-11 place-items-center rounded-full bg-white/10">
        <ChevronLeft className="size-6" />
      </button>
      <p className="mt-8 text-sm font-semibold tracking-[0.2em] uppercase text-white/70">Juego nuevo</p>
      <h1 className="mt-2 font-display text-5xl leading-none uppercase">Yo nunca</h1>
      <article className="rise mt-8 flex flex-1 items-center">
        <p className="text-3xl leading-snug font-medium">Yo nunca he {NEVER_HAVE_I[index]}.</p>
      </article>
      <p className="text-sm text-white/70">Quien lo haya hecho, levanta la mano. Luego, la siguiente.</p>
      <button type="button" onClick={onNext} className="mt-4 h-14 rounded-2xl bg-white font-semibold text-ink">
        Siguiente
      </button>
    </section>
  );
}
