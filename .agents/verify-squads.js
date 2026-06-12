// Verificacion: los jugadores que devuelve nuestra API por pais deben coincidir
// EXACTAMENTE con el plantel oficial de ese pais segun Zafronix (fuente de verdad).
const { execSync } = require("child_process");
const fs = require("fs");

const ZAFRONIX_KEY = process.env.ZAFRONIX_KEY;
const TOKEN = process.argv[2];

const ALIASES = {
  "cabo verde": "cape verde",
  "congo dr": "dr congo",
  czechia: "czech republic",
  "cote d'ivoire": "ivory coast",
  "ir iran": "iran",
  "korea republic": "south korea",
  turkiye: "turkey",
  usa: "united states"
};

const norm = (s) =>
  s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").trim();

const curl = (url, headers = []) => {
  const h = headers.map((x) => `-H "${x}"`).join(" ");
  return JSON.parse(execSync(`curl -s -m 60 ${h} "${url}"`, { encoding: "utf8", maxBuffer: 50 * 1024 * 1024 }));
};

// 1. Fuente de verdad: torneo oficial Zafronix
const tournament = curl("https://api.zafronix.com/fifa/worldcup/v1/tournaments/2026", [
  `X-API-Key: ${ZAFRONIX_KEY}`
]);
const teams = tournament.data?.teams ?? tournament.teams;
console.log(`Fuente oficial Zafronix: ${teams.length} selecciones`);

// Mapa global: jugador (normalizado) -> equipo oficial al que pertenece
const playerToOfficialTeam = new Map();
for (const t of teams) {
  for (const p of t.squad ?? []) {
    const key = norm(p.name);
    if (!playerToOfficialTeam.has(key)) playerToOfficialTeam.set(key, []);
    playerToOfficialTeam.get(key).push(t.name);
  }
}

// 2. Nuestros 48 paises (de la lista de partidos)
const countries = JSON.parse(fs.readFileSync(".agents/countries.json", "utf8"));

let totalChecked = 0;
const problems = [];
const summary = [];

for (const country of countries) {
  const resp = curl(
    `http://localhost:8080/api/countries/${encodeURIComponent(country)}/squad`,
    [`Authorization: Bearer ${TOKEN}`]
  );
  const ours = (resp.players ?? []).map((p) => p.playerName);
  const source = resp.source;

  // Equipo oficial esperado (misma logica que la API)
  const clean = norm(country);
  const aliased = ALIASES[clean] ?? clean;
  const official = teams.find((t) => {
    const tn = norm(t.name);
    return tn === clean || tn === aliased || tn.replace(/\s+/g, "") === clean.replace(/\s+/g, "");
  });

  if (!official) {
    problems.push(`${country}: NO se encontro seleccion oficial en Zafronix`);
    continue;
  }

  const officialNames = new Set((official.squad ?? []).map((p) => norm(p.name)));
  const extra = ours.filter((n) => !officialNames.has(norm(n)));
  const missing = [...officialNames].filter(
    (n) => !ours.some((o) => norm(o) === n)
  );

  // Jugadores cruzados: devueltos para este pais pero que oficialmente son de OTRO
  const crossed = ours.filter((n) => {
    const owners = playerToOfficialTeam.get(norm(n)) ?? [];
    return owners.length > 0 && !owners.includes(official.name);
  });

  totalChecked += ours.length;
  if (source !== "zafronix") problems.push(`${country}: usa fuente "${source}" en vez de zafronix`);
  if (extra.length) problems.push(`${country}: ${extra.length} jugadores que NO estan en el plantel oficial: ${extra.slice(0, 5).join(", ")}`);
  if (missing.length) problems.push(`${country}: faltan ${missing.length} del plantel oficial: ${missing.slice(0, 5).join(", ")}`);
  if (crossed.length) problems.push(`${country}: ${crossed.length} jugadores de OTRO pais: ${crossed.slice(0, 5).join(", ")}`);

  summary.push(`${country} -> ${official.name}: ${ours.length} jugadores, fuente=${source}, sobran=${extra.length}, faltan=${missing.length}, cruzados=${crossed.length}`);
}

console.log("\n--- DETALLE POR PAIS ---");
for (const line of summary) console.log(line);
console.log(`\nTotal jugadores verificados: ${totalChecked}`);
if (problems.length === 0) {
  console.log("RESULTADO: TODOS los jugadores pertenecen a su pais oficial. 0 errores.");
} else {
  console.log(`RESULTADO: ${problems.length} PROBLEMAS:`);
  for (const p of problems) console.log(" - " + p);
}
