export type Mode = "couple" | "group";
export type Level = "fun" | "soft" | "bold";
export type Kind = "truth" | "dare";

export type CardDef = {
  id: string;
  kind: Kind;
  level: Level;
  audience: "any" | Mode;
  text: string;
};

export const LEVELS: { id: Level; title: string; line: string }[] = [
  {
    id: "fun",
    title: "Diversión",
    line: "Para romper el hielo y empezar a reír.",
  },
  {
    id: "soft",
    title: "Suave",
    line: "Preguntas de verdad y retos con cariño.",
  },
  {
    id: "bold",
    title: "Atrevido",
    line: "Coqueteo y confesiones. Sin nada explícito.",
  },
];

const truths: CardDef[] = [
  { id: "tf1", kind: "truth", level: "fun", audience: "any", text: "{you}, ¿cuál es tu canción de karaoke secreta?" },
  { id: "tf2", kind: "truth", level: "fun", audience: "any", text: "{you}, ¿qué es lo más raro que has buscado en internet esta semana?" },
  { id: "tf3", kind: "truth", level: "fun", audience: "any", text: "{you}, si pudieras cenar con alguien famoso, ¿con quién sería y qué pedirías?" },
  { id: "tf4", kind: "truth", level: "fun", audience: "any", text: "{you}, ¿cuál es tu habilidad más inútil y por qué la defiendes?" },
  { id: "tf5", kind: "truth", level: "fun", audience: "any", text: "{you}, ¿qué app abres justo antes de dormir?" },
  { id: "tf6", kind: "truth", level: "fun", audience: "any", text: "{you}, ¿cuál fue tu apodo de la infancia?" },
  { id: "tf7", kind: "truth", level: "fun", audience: "any", text: "{you}, ¿qué comida podrías repetir una semana entera?" },
  { id: "tf8", kind: "truth", level: "fun", audience: "any", text: "{you}, ¿qué serie has visto más veces de las que admites?" },
  { id: "tf9", kind: "truth", level: "fun", audience: "any", text: "{you}, ¿cuál es la mentira piadosa más reciente que has dicho?" },
  { id: "tf10", kind: "truth", level: "fun", audience: "any", text: "{you}, ¿quién de aquí tiene la mejor risa? Defiéndelo." },
  { id: "tf11", kind: "truth", level: "fun", audience: "group", text: "{you}, si esta noche fuera una película, ¿qué género sería?" },
  { id: "tf12", kind: "truth", level: "fun", audience: "couple", text: "{you}, ¿qué manía de {other} ya te hace gracia?" },

  { id: "ts1", kind: "truth", level: "soft", audience: "any", text: "{you}, ¿qué te costó admitir este año?" },
  { id: "ts2", kind: "truth", level: "soft", audience: "any", text: "{you}, ¿qué detalle de {other} te hace sentir en confianza?" },
  { id: "ts3", kind: "truth", level: "soft", audience: "any", text: "{you}, ¿cuál es un miedo pequeño que casi nadie conoce?" },
  { id: "ts4", kind: "truth", level: "soft", audience: "any", text: "{you}, ¿qué momento de esta semana te gustaría repetir?" },
  { id: "ts5", kind: "truth", level: "soft", audience: "any", text: "{you}, ¿qué consejo te gustaría haber oído antes?" },
  { id: "ts6", kind: "truth", level: "soft", audience: "any", text: "{you}, ¿qué haces cuando quieres que te animen?" },
  { id: "ts7", kind: "truth", level: "soft", audience: "any", text: "{you}, ¿de qué te sientes orgulloso y casi no lo cuentas?" },
  { id: "ts8", kind: "truth", level: "soft", audience: "any", text: "{you}, ¿qué te hace sentir en casa, aunque no estés en la tuya?" },
  { id: "ts9", kind: "truth", level: "soft", audience: "couple", text: "{you}, ¿qué fue lo primero que notaste de {other}?" },
  { id: "ts10", kind: "truth", level: "soft", audience: "couple", text: "{you}, ¿qué tradición de los dos no cambiarías?" },
  { id: "ts11", kind: "truth", level: "soft", audience: "group", text: "{you}, ¿quién de aquí te sorprendería siendo un gran amigo de viaje?" },
  { id: "ts12", kind: "truth", level: "soft", audience: "any", text: "{you}, ¿qué hábito te gustaría dejar este mes, sin drama?" },

  { id: "tb1", kind: "truth", level: "bold", audience: "any", text: "{you}, ¿qué es lo más romántico que has hecho y casi nadie sabe?" },
  { id: "tb2", kind: "truth", level: "bold", audience: "any", text: "{you}, ¿qué cumplido te desarma aunque finjas que no?" },
  { id: "tb3", kind: "truth", level: "bold", audience: "any", text: "{you}, ¿has ensayado una conversación delante del espejo antes de decirla?" },
  { id: "tb4", kind: "truth", level: "bold", audience: "any", text: "{you}, cuando alguien te gusta, ¿miras primero la risa, las manos o cómo habla?" },
  { id: "tb5", kind: "truth", level: "bold", audience: "any", text: "{you}, ¿cuál ha sido tu cita más torpe? Cuéntala sin suavizarla." },
  { id: "tb6", kind: "truth", level: "bold", audience: "any", text: "{you}, ¿qué canción pones cuando quieres coquetear un poco?" },
  { id: "tb7", kind: "truth", level: "bold", audience: "couple", text: "{you}, ¿qué detalle de {other} te sigue gustando como el primer día?" },
  { id: "tb8", kind: "truth", level: "bold", audience: "couple", text: "{you}, ¿qué plan de dos te apetece y todavía no habéis hecho?" },
  { id: "tb9", kind: "truth", level: "bold", audience: "couple", text: "{you}, ¿en qué momento supiste que {other} te importaba de verdad?" },
  { id: "tb10", kind: "truth", level: "bold", audience: "couple", text: "{you}, ¿qué te gustaría que {other} hiciera más a menudo, sin que sea un reproche?" },
  { id: "tb11", kind: "truth", level: "bold", audience: "group", text: "{you}, describe a la persona de aquí con la que irías a un concierto mañana. Al final, di el nombre." },
  { id: "tb12", kind: "truth", level: "bold", audience: "group", text: "{you}, ¿quién de aquí tendría la cita más divertida y por qué?" },
];

const dares: CardDef[] = [
  { id: "df1", kind: "dare", level: "fun", audience: "any", text: "{you}, ponle un apodo a cada persona. Se usa el resto de la partida." },
  { id: "df2", kind: "dare", level: "fun", audience: "any", text: "{you}, imita a {other} durante quince segundos." },
  { id: "df3", kind: "dare", level: "fun", audience: "any", text: "{you}, habla con acento de película hasta que te toque otra vez." },
  { id: "df4", kind: "dare", level: "fun", audience: "any", text: "{you}, cuenta un chiste. Si nadie ríe, haces una reverencia igual." },
  { id: "df5", kind: "dare", level: "fun", audience: "any", text: "{you}, inventa un baile de tres pasos y enséñalo ahora." },
  { id: "df6", kind: "dare", level: "fun", audience: "any", text: "{you}, di el abecedario al revés hasta donde llegues sin reírte." },
  { id: "df7", kind: "dare", level: "fun", audience: "any", text: "{you}, describe tu día usando solo tres palabras." },
  { id: "df8", kind: "dare", level: "fun", audience: "any", text: "{you}, canta el estribillo de la primera canción que te venga." },
  { id: "df9", kind: "dare", level: "fun", audience: "any", text: "{you}, camina hasta la puerta como si fuera una pasarela." },
  { id: "df10", kind: "dare", level: "fun", audience: "any", text: "{you}, dile a {other} un cumplido absurdo y muy específico." },
  { id: "df11", kind: "dare", level: "fun", audience: "group", text: "{you}, dirige al grupo para una foto de portada. Tú no sales: solo mandas." },
  { id: "df12", kind: "dare", level: "fun", audience: "couple", text: "{you}, cuenta en un minuto el día de hoy como si fuera un parte meteorológico." },

  { id: "ds1", kind: "dare", level: "soft", audience: "any", text: "{you}, mira a {other} y dile algo que aprecias de verdad." },
  { id: "ds2", kind: "dare", level: "soft", audience: "any", text: "{you}, escribe una frase bonita en una nota y dásela a {other}." },
  { id: "ds3", kind: "dare", level: "soft", audience: "any", text: "{you}, cuenta una historia de treinta segundos en la que {other} es quien salva el día." },
  { id: "ds4", kind: "dare", level: "soft", audience: "any", text: "{you}, elige una canción que te recuerde a alguien de aquí y di por qué." },
  { id: "ds5", kind: "dare", level: "soft", audience: "group", text: "{you}, haz un brindis corto por el grupo. Sin ironía." },
  { id: "ds6", kind: "dare", level: "soft", audience: "any", text: "{you}, describe a {other} con tres adjetivos. Uno tiene que ser inesperado." },
  { id: "ds7", kind: "dare", level: "soft", audience: "any", text: "{you}, promete en voz alta un plan pequeño para esta semana." },
  { id: "ds8", kind: "dare", level: "soft", audience: "couple", text: "{you}, cuenta en un minuto el día en que conociste a {other}." },
  { id: "ds9", kind: "dare", level: "soft", audience: "couple", text: "{you}, pon una mano en el hombro de {other} y di qué te tranquiliza de estar juntos." },
  { id: "ds10", kind: "dare", level: "soft", audience: "group", text: "{you}, elige a {other} y cuenta un recuerdo bonito que tengáis, aunque sea de esta misma noche." },
  { id: "ds11", kind: "dare", level: "soft", audience: "any", text: "{you}, di en voz alta algo que quieras hacer más y algo que quieras hacer menos." },
  { id: "ds12", kind: "dare", level: "soft", audience: "any", text: "{you}, agradece a {other} un gesto concreto, no un genérico «gracias por todo»." },

  { id: "db1", kind: "dare", level: "bold", audience: "any", text: "{you}, mira a {other} a los ojos durante veinte segundos. Si te ríes, empiezas de nuevo." },
  { id: "db2", kind: "dare", level: "bold", audience: "any", text: "{you}, dile a {other} un cumplido que no sea sobre la ropa." },
  { id: "db3", kind: "dare", level: "bold", audience: "any", text: "{you}, invita a {other} a un baile lento de veinte segundos. Si no quiere, bailas tú con estilo." },
  { id: "db4", kind: "dare", level: "bold", audience: "any", text: "{you}, susurra a {other} el plan de cita que inventarías para esta noche." },
  { id: "db5", kind: "dare", level: "bold", audience: "any", text: "{you}, con {other}, recread en diez segundos cómo os saludaríais en una primera cita." },
  { id: "db6", kind: "dare", level: "bold", audience: "any", text: "{you}, di la frase más cursi que se te ocurra, mirando a {other}." },
  { id: "db7", kind: "dare", level: "bold", audience: "couple", text: "{you}, si los dos queréis, dale a {other} un beso en la mejilla o en la mano." },
  { id: "db8", kind: "dare", level: "bold", audience: "couple", text: "{you}, poned una canción y bailad juntos hasta el estribillo." },
  { id: "db9", kind: "dare", level: "bold", audience: "couple", text: "{you}, dile a {other} tres cosas que te gustan, sin pausa y sin broma." },
  { id: "db10", kind: "dare", level: "bold", audience: "group", text: "{you}, pide un baile corto a {other}. Si dice que no, lo haces tú solo y con ganas." },
  { id: "db11", kind: "dare", level: "bold", audience: "any", text: "{you}, confiesa un crush de película o de canción, con más entusiasmo del necesario." },
  { id: "db12", kind: "dare", level: "bold", audience: "group", text: "{you}, elige a {other} y di, en serio, qué le dirías si esta fuera vuestra primera cita." },
];

export const DECK: CardDef[] = [...truths, ...dares];

export const NEVER_HAVE_I: string[] = [
  "llegado tarde a propósito",
  "cantado en la ducha hoy",
  "fingido que entendía un chiste",
  "escrito un mensaje y borrado el chat",
  "bailado a solas en la cocina",
  "repetido el mismo conjunto dos días seguidos",
  "hablado con una mascota como si fuera a responder",
  "buscado a alguien en redes antes de verle",
  "comido el último trozo sin preguntar",
  "ensayado una conversación delante del espejo",
  "dicho «ya voy» sin moverme del sitio",
  "reído tanto que me dolió la tripa",
  "puesto una alarma y vuelto a dormir «cinco minutos»",
  "fingido que el móvil no tenía batería",
  "aprendido un baile solo para una fiesta",
];

export function fillCard(text: string, you: string, other: string) {
  return text.replaceAll("{you}", you).replaceAll("{other}", other);
}
