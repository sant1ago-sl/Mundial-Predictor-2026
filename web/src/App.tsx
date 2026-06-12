import { GoogleLogin } from "@react-oauth/google";
import {
  ArrowLeft,
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  Check,
  Crown,
  Goal,
  House,
  KeyRound,
  ListChecks,
  LockKeyhole,
  LogIn,
  LogOut,
  Mail,
  MapPin,
  Medal,
  Moon,
  Plus,
  RefreshCw,
  Search,
  Send,
  ShieldCheck,
  Star,
  Sun,
  Target,
  Trophy,
  UserPlus,
  Users,
  X
} from "lucide-react";
import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import appLogo from "./assets/logo.png";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "/api";
const GOOGLE_CLIENT_ID = import.meta.env.VITE_GOOGLE_CLIENT_ID;
const RECAPTCHA_SITE_KEY = import.meta.env.VITE_RECAPTCHA_SITE_KEY;


type User = {
  id: string;
  name: string;
  email: string;
  avatarUrl?: string | null;
};

type Room = {
  id: string;
  name: string;
  inviteCode: string;
  _count?: { members: number };
};

type Match = {
  id: string;
  matchNumber?: number | null;
  stage?: "GROUP" | "R32" | "R16" | "QF" | "SF" | "TP" | "FINAL";
  groupName?: string | null;
  homeTeam: string;
  awayTeam: string;
  homeTeamCode?: string | null;
  awayTeamCode?: string | null;
  startsAt: string;
  venue?: string | null;
  city?: string | null;
  country?: string | null;
  status: "SCHEDULED" | "FINISHED";
  homeScore: number | null;
  awayScore: number | null;
};

type Prediction = {
  id: string;
  matchId: string;
  homeScore: number;
  awayScore: number;
  pointsCalculated: number;
};

type LeaderboardRow = {
  position: number;
  name: string;
  email: string;
  points: number;
  predictions: number;
  pendingPredictions: number;
  finishedPredictions: number;
  exactScores: number;
  winnerHits: number;
  accuracy: number;
};

type MyPrediction = {
  id: string;
  matchId: string;
  homeTeam: string;
  awayTeam: string;
  startsAt: string;
  status: "SCHEDULED" | "FINISHED";
  actualHomeScore: number | null;
  actualAwayScore: number | null;
  homeScore: number;
  awayScore: number;
  pointsCalculated: number;
  winnerCorrect: boolean;
};

type Overview = {
  room: Room;
  matches: Match[];
  predictions: Prediction[];
  myPredictions: MyPrediction[];
  leaderboard: LeaderboardRow[];
};

type AiInsights = {
  matches: Array<{
    id: string;
    homeTeam: string;
    awayTeam: string;
    startsAt: string;
    venue?: string | null;
    homeTeamCode?: string | null;
    awayTeamCode?: string | null;
    status: "SCHEDULED" | "FINISHED";
  }>;
  analyses: Record<string, {
    probabilities: {
      homeWin: number;
      draw: number;
      awayWin: number;
    };
    expectedScore: {
      homeScore: number;
      awayScore: number;
    };
    textInsights: string[];
  }>;
  roomStats: {
    consensus: {
      matchLabel: string;
      option: string;
      percentage: number;
    } | null;
    underdog: {
      name: string;
      email: string;
      accuracy: number;
      points: number;
    } | null;
    averagePoints: number;
    earlyRate: number;
  };
};

const storedToken = localStorage.getItem("mundial-token");
const storedUser = localStorage.getItem("mundial-user");
const storedTheme = localStorage.getItem("mundial-theme") as "dark" | "light" | null;

// FIFA 3-letter code → flagcdn.com ISO code (all WC 2026 teams)
const FIFA_TO_FLAG_CODES: Record<string, string> = {
  ALG: "dz", ARG: "ar", AUS: "au", AUT: "at", BEL: "be",
  BIH: "ba", BRA: "br", CMR: "cm", CAN: "ca", CHI: "cl",
  CHN: "cn", CIV: "ci", COD: "cd", COL: "co", CPV: "cv",
  CRC: "cr", CRO: "hr", CUW: "cw", CZE: "cz", DEN: "dk",
  ECU: "ec", EGY: "eg", ENG: "gb-eng", ESP: "es", FRA: "fr",
  GER: "de", GHA: "gh", HAI: "ht", HON: "hn", HUN: "hu",
  IDN: "id", IRA: "ir", IRN: "ir", IRQ: "iq", JPN: "jp",
  JOR: "jo", KOR: "kr", KSA: "sa", MAR: "ma", MEX: "mx",
  MLI: "ml", NED: "nl", NGA: "ng", NOR: "no", NZL: "nz",
  PAN: "pa", PAR: "py", PER: "pe", POL: "pl", POR: "pt",
  QAT: "qa", ROM: "ro", RSA: "za", SCO: "gb-sct", SEN: "sn",
  SLO: "si", SRB: "rs", SUI: "ch", SWE: "se", TUN: "tn",
  TUR: "tr", UAE: "ae", UKR: "ua", URU: "uy", USA: "us",
  UZB: "uz", VEN: "ve", WAL: "gb-wls", SLK: "sk", SVK: "sk",
};

// Team name → flagcdn.com ISO code (fallback when FIFA code is missing)
const TEAM_NAME_TO_ISO: Record<string, string> = {
  Algeria: "dz", Argentina: "ar", Australia: "au", Austria: "at",
  Belgium: "be", "Bosnia and Herzegovina": "ba", Brazil: "br",
  Cameroon: "cm", Canada: "ca", Chile: "cl", China: "cn",
  "Côte d'Ivoire": "ci", "Ivory Coast": "ci", "Congo DR": "cd",
  Colombia: "co", "Costa Rica": "cr", Croatia: "hr", "Curaçao": "cw",
  Curacao: "cw", Czechia: "cz", "Czech Republic": "cz", Denmark: "dk",
  Ecuador: "ec", Egypt: "eg", England: "gb-eng", Spain: "es",
  France: "fr", Germany: "de", Ghana: "gh", Haiti: "ht",
  Honduras: "hn", Hungary: "hu", Indonesia: "id", Iran: "ir",
  Iraq: "iq", Japan: "jp", Jordan: "jo", "Korea Republic": "kr",
  "South Korea": "kr", "Saudi Arabia": "sa", Morocco: "ma",
  Mexico: "mx", Mali: "ml", Netherlands: "nl", Nigeria: "ng",
  "New Zealand": "nz", Panama: "pa", Paraguay: "py", Peru: "pe",
  Poland: "pl", Portugal: "pt", Qatar: "qa", Romania: "ro",
  "South Africa": "za", Scotland: "gb-sct", Senegal: "sn",
  Slovenia: "si", Serbia: "rs", Switzerland: "ch", Tunisia: "tn",
  "Türkiye": "tr", Turkey: "tr", UAE: "ae", "United Arab Emirates": "ae",
  Ukraine: "ua", Uruguay: "uy", USA: "us", "United States": "us",
  Venezuela: "ve", Wales: "gb-wls", Slovakia: "sk",
  Norway: "no", Sweden: "se", Uzbekistan: "uz",
  "Cabo Verde": "cv", "Cape Verde": "cv", "IR Iran": "ir",
  // Spanish names
  Alemania: "de", Brasil: "br", España: "es",
  Espana: "es", Francia: "fr", Japón: "jp", Japon: "jp",
  Marruecos: "ma", México: "mx", Perú: "pe", Turquía: "tr",
};

const flagUrlForMatchTeam = (team: string, code?: string | null) => {
  const byCode = code ? FIFA_TO_FLAG_CODES[code.toUpperCase()] : undefined;
  if (byCode) return `https://flagcdn.com/w80/${byCode}.png`;
  const byName = team ? TEAM_NAME_TO_ISO[team] : undefined;
  if (byName) return `https://flagcdn.com/w80/${byName}.png`;
  return undefined;
};

// Codigos de equipos "por definir" (fases eliminatorias): 1A/2A = 1°/2° de grupo,
// 3XXXXX = mejor tercero entre esos grupos, W## = ganador del partido ##, L## = perdedor del partido ##
const PLACEHOLDER_TEAM_CODE = /^(\d|[LW]\d)/;

const placeholderTeamLabel = (code: string): string | null => {
  const groupMatch = code.match(/^([12])([A-L])$/);
  if (groupMatch) return `${groupMatch[1]}° Grupo ${groupMatch[2]}`;

  const thirdMatch = code.match(/^3([A-L]{2,})$/);
  if (thirdMatch) return `3° mejor (Grupos ${thirdMatch[1].split("").join("/")})`;

  const winMatch = code.match(/^W(\d+)$/);
  if (winMatch) return `Ganador Partido ${winMatch[1]}`;

  const loseMatch = code.match(/^L(\d+)$/);
  if (loseMatch) return `Perdedor Partido ${loseMatch[1]}`;

  return null;
};

// La API guarda los nombres de paises en ingles (asi llegan del proveedor);
// este mapa los traduce para mostrarlos en español en toda la UI.
const COUNTRY_NAME_ES: Record<string, string> = {
  Algeria: "Argelia",
  Belgium: "Bélgica",
  "Bosnia and Herzegovina": "Bosnia y Herzegovina",
  Brazil: "Brasil",
  Canada: "Canadá",
  "Congo DR": "RD del Congo",
  Croatia: "Croacia",
  "Curaçao": "Curazao",
  Curacao: "Curazao",
  Czechia: "Chequia",
  "Czech Republic": "Chequia",
  "Côte d'Ivoire": "Costa de Marfil",
  "Ivory Coast": "Costa de Marfil",
  Denmark: "Dinamarca",
  Egypt: "Egipto",
  England: "Inglaterra",
  Finland: "Finlandia",
  France: "Francia",
  Germany: "Alemania",
  Greece: "Grecia",
  Haiti: "Haití",
  "IR Iran": "Irán",
  Iran: "Irán",
  Iraq: "Irak",
  Ireland: "Irlanda",
  Italy: "Italia",
  Japan: "Japón",
  Jordan: "Jordania",
  "Korea Republic": "Corea del Sur",
  "South Korea": "Corea del Sur",
  Mexico: "México",
  Morocco: "Marruecos",
  Netherlands: "Países Bajos",
  "New Zealand": "Nueva Zelanda",
  Norway: "Noruega",
  Panama: "Panamá",
  Poland: "Polonia",
  Qatar: "Catar",
  Romania: "Rumania",
  "Saudi Arabia": "Arabia Saudita",
  Scotland: "Escocia",
  Slovakia: "Eslovaquia",
  Slovenia: "Eslovenia",
  "South Africa": "Sudáfrica",
  Spain: "España",
  Sweden: "Suecia",
  Switzerland: "Suiza",
  Tunisia: "Túnez",
  "Türkiye": "Turquía",
  Turkey: "Turquía",
  Ukraine: "Ucrania",
  "United States": "Estados Unidos",
  USA: "Estados Unidos",
  Uzbekistan: "Uzbekistán",
  Wales: "Gales",
};

const countryDisplayName = (country: string): string =>
  COUNTRY_NAME_ES[country] ?? country;

// Convierte codigos como "1A", "W73" o "3ABCDF" en una etiqueta legible en español;
// los nombres reales de paises se traducen al español.
const teamDisplayName = (team?: string | null): string => {
  if (!team) return "Por confirmar";
  if (!PLACEHOLDER_TEAM_CODE.test(team)) return countryDisplayName(team);
  return placeholderTeamLabel(team) ?? team;
};

// Ventana en la que un partido iniciado se considera "en juego" (120' + descansos/alargue)
const LIVE_WINDOW_MS = 150 * 60 * 1000;

const formatCountdown = (ms: number): string => {
  const totalMin = Math.max(0, Math.floor(ms / 60000));
  const days = Math.floor(totalMin / 1440);
  const hours = Math.floor((totalMin % 1440) / 60);
  const minutes = totalMin % 60;
  if (days > 0) return `Empieza en ${days}d ${hours}h`;
  if (hours > 0) return `Empieza en ${hours}h ${minutes}m`;
  if (minutes > 0) return `Empieza en ${minutes} min`;
  return "Por comenzar";
};

const STAGE_LABEL: Record<string, string> = {
  GROUP: "Grupo",
  R32: "Dieciseisavos",
  R16: "Octavos",
  QF: "Cuartos",
  SF: "Semifinal",
  TP: "Tercer puesto",
  FINAL: "Final"
};

const displayName = (name: string, email: string) => {
  const cleaned = name.trim();
  if (!cleaned || /^(id|user|usuario)[-_ ]?\d+$/i.test(cleaned) || /^c[a-z0-9]{12,}$/i.test(cleaned)) {
    return email
      .split("@")[0]
      .replace(/[._-]+/g, " ")
      .split(/\s+/)
      .filter(Boolean)
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" ");
  }
  return cleaned;
};

async function request<T>(
  path: string,
  options: RequestInit = {},
  token?: string | null
): Promise<T> {
  const response = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers
    }
  });

  if (!response.ok) {
    const body = await response.json().catch(() => ({}));
    throw new Error(body.message ?? "No se pudo completar la operacion");
  }
  return response.json();
}

async function getCaptchaToken(action: string) {
  if (!RECAPTCHA_SITE_KEY || !window.grecaptcha) return undefined;

  return new Promise<string | undefined>((resolve, reject) => {
    window.grecaptcha!.ready(() => {
      window
        .grecaptcha!.execute(RECAPTCHA_SITE_KEY, { action })
        .then(resolve)
        .catch(reject);
    });
  });
}

export function App() {
  const [path, setPath] = useState(window.location.pathname);
  const [token, setToken] = useState<string | null>(storedToken);
  const [user, setUser] = useState<User | null>(
    storedUser ? JSON.parse(storedUser) : null
  );
  const [theme, setTheme] = useState<"dark" | "light">(storedTheme ?? "dark");
  const [rooms, setRooms] = useState<Room[]>([]);
  const [selectedRoomId, setSelectedRoomId] = useState<string>("");
  const [overview, setOverview] = useState<Overview | null>(null);
  const [allMatches, setAllMatches] = useState<Match[]>([]);
  const [aiInsights, setAiInsights] = useState<AiInsights | null>(null);
  const [activeView, setActiveView] = useState<
    "home" | "matches" | "predictions" | "ranking" | "players" | "ai" | "rooms"
  >(() => {
    const stored = localStorage.getItem("mundial-view");
    return stored === "matches" || stored === "predictions" || stored === "ranking" ||
      stored === "players" || stored === "ai" || stored === "rooms"
      ? stored
      : "home";
  });
  const [accent, setAccent] = useState<string>(
    () => localStorage.getItem("mundial-accent") ?? "esmeralda"
  );
  const [message, setMessage] = useState("");

  const [selectedAiMatchId, setSelectedAiMatchId] = useState<string>("");
  const [selectedCountry, setSelectedCountry] = useState<string>("");
  const [countrySquad, setCountrySquad] = useState<any[]>([]);
  const [selectedPlayer, setSelectedPlayer] = useState<any | null>(null);
  const [squadView, setSquadView] = useState<"pitch" | "list">("pitch");
  const [squadSearch, setSquadSearch] = useState("");
  const [squadLoading, setSquadLoading] = useState(false);
  const [syncing, setSyncing] = useState(false);

  const [matchSearch, setMatchSearch] = useState("");
  const [matchStageFilter, setMatchStageFilter] = useState<string>("ALL");
  const [matchStatusFilter, setMatchStatusFilter] = useState<
    "ALL" | "SCHEDULED" | "FINISHED" | "PREDICTED" | "UNPREDICTED"
  >("ALL");

  const [authMode, setAuthMode] = useState<"login" | "register" | "verify">("login");
  const [authLoading, setAuthLoading] = useState(false);
  const [pendingVerifyEmail, setPendingVerifyEmail] = useState("");
  const [devCodeHint, setDevCodeHint] = useState<string | null>(null);

  // Reloj que avanza cada 30s: con el se recalculan "en juego", "proximo partido" y la cuenta regresiva
  const [now, setNow] = useState<number>(() => Date.now());
  useEffect(() => {
    const id = window.setInterval(() => setNow(Date.now()), 30_000);
    return () => window.clearInterval(id);
  }, []);

  const selectedPredictionMap = useMemo(
    () => new Map(overview?.predictions.map((item) => [item.matchId, item])),
    [overview]
  );
  const visibleMatches = overview?.matches ?? allMatches;
  const predictedCount = overview?.predictions.length ?? 0;
  const matchCount = visibleMatches.length;
  const roomMembers = overview?.room._count?.members ?? 0;
  const leader = overview?.leaderboard[0];
  const isPublicLoginRoute = path === "/login";

  const isLiveMatch = (match: Match) => {
    if (match.status === "FINISHED") return false;
    const kickoff = new Date(match.startsAt).getTime();
    return kickoff <= now && now < kickoff + LIVE_WINDOW_MS;
  };

  // Partido en juego ahora mismo (si hay) y el siguiente que aun no comienza
  const liveMatch = useMemo(
    () =>
      [...visibleMatches]
        .filter(isLiveMatch)
        .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime())[0],
    [visibleMatches, now]
  );

  const nextMatch = useMemo(
    () =>
      [...visibleMatches]
        .filter((match) => match.status === "SCHEDULED" && new Date(match.startsAt).getTime() > now)
        .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime())[0] ??
      visibleMatches[0],
    [visibleMatches, now]
  );

  const carouselMatches = useMemo(() => {
    const ordered = [...visibleMatches].sort(
      (a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
    );
    const live = ordered.filter(isLiveMatch);
    const upcoming = ordered.filter(
      (match) => match.status === "SCHEDULED" && new Date(match.startsAt).getTime() > now
    );
    const source = [...live, ...upcoming];
    return (source.length > 0 ? source : visibleMatches).slice(0, 12);
  }, [visibleMatches, now]);

  const availableStages = useMemo(() => {
    const order = ["GROUP", "R32", "R16", "QF", "SF", "TP", "FINAL"];
    const present = new Set(visibleMatches.map((m) => m.stage).filter(Boolean) as string[]);
    return order.filter((stage) => present.has(stage));
  }, [visibleMatches]);

  const filteredMatches = useMemo(() => {
    const fold = (value: string) =>
      value.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    const term = fold(matchSearch.trim());
    return visibleMatches.filter((match) => {
      if (matchStageFilter !== "ALL" && match.stage !== matchStageFilter) return false;
      if (matchStatusFilter === "SCHEDULED" && match.status !== "SCHEDULED") return false;
      if (matchStatusFilter === "FINISHED" && match.status !== "FINISHED") return false;
      if (matchStatusFilter === "PREDICTED" && !selectedPredictionMap.has(match.id)) return false;
      if (matchStatusFilter === "UNPREDICTED" && selectedPredictionMap.has(match.id)) return false;
      if (term) {
        const haystack = fold(
          `${match.homeTeam} ${match.awayTeam} ${teamDisplayName(match.homeTeam)} ${teamDisplayName(match.awayTeam)}`
        );
        if (!haystack.includes(term)) return false;
      }
      return true;
    });
  }, [visibleMatches, matchSearch, matchStageFilter, matchStatusFilter, selectedPredictionMap]);

  const showMessage = (value: string) => {
    setMessage(value);
    window.setTimeout(() => setMessage(""), 3200);
  };

  const toggleTheme = () => {
    setTheme((current) => {
      const next = current === "dark" ? "light" : "dark";
      localStorage.setItem("mundial-theme", next);
      return next;
    });
  };

  const navigate = useCallback((nextPath: string) => {
    window.history.pushState({}, "", nextPath);
    setPath(nextPath);
  }, []);

  const clearSession = useCallback(
    (nextPath = "/login") => {
      localStorage.removeItem("mundial-token");
      localStorage.removeItem("mundial-user");
      setToken(null);
      setUser(null);
      setRooms([]);
      setOverview(null);
      setAllMatches([]);
      setSelectedRoomId("");
      setAiInsights(null);
      navigate(nextPath);
    },
    [navigate]
  );

  const handleRequestError = useCallback(
    (error: Error) => {
      if (
        error.message.includes("Token invalido") ||
        error.message.includes("No autenticado")
      ) {
        clearSession("/login");
        showMessage("Sesion vencida. Vuelve a iniciar sesion.");
        return;
      }
      showMessage(error.message);
    },
    [clearSession]
  );

  useEffect(() => {
    const syncPath = () => setPath(window.location.pathname);
    window.addEventListener("popstate", syncPath);
    return () => window.removeEventListener("popstate", syncPath);
  }, []);

  useEffect(() => {
    if (!token && !isPublicLoginRoute) {
      navigate("/login");
    }
    if (token && user && isPublicLoginRoute) {
      navigate("/");
    }
  }, [token, user, isPublicLoginRoute, navigate]);

  const loadRooms = async () => {
    if (!token) return;
    const nextRooms = await request<Room[]>("/rooms", {}, token);
    setRooms(nextRooms);
    if (!selectedRoomId && nextRooms.length > 0) {
      const personal = nextRooms.find((r) => r.name === "Mis predicciones");
      setSelectedRoomId(personal?.id ?? nextRooms[0].id);
    }
  };

  const loadOverview = async (roomId: string) => {
    if (!token || !roomId) return;
    const data = await request<Overview>(`/rooms/${roomId}/overview`, {}, token);
    setOverview(data);
  };

  const loadAiInsights = async (roomId: string) => {
    if (!token || !roomId) return;
    const data = await request<AiInsights>(`/rooms/${roomId}/ai-insights`, {}, token);
    setAiInsights(data);
  };

  const loadMatches = async () => {
    if (!token) return;
    const data = await request<Match[]>("/matches", {}, token);
    setAllMatches(data);
  };

  useEffect(() => {
    loadRooms().catch((error) => handleRequestError(error));
    loadMatches().catch((error) => handleRequestError(error));
  }, [token]);

  // Refresco silencioso periodico: trae estados y marcadores nuevos sin recargar la pagina
  useEffect(() => {
    if (!token) return;
    const id = window.setInterval(() => {
      loadMatches().catch(() => {});
      if (selectedRoomId) {
        loadOverview(selectedRoomId).catch(() => {});
      }
    }, 90_000);
    return () => window.clearInterval(id);
  }, [token, selectedRoomId]);

  useEffect(() => {
    if (!RECAPTCHA_SITE_KEY || window.grecaptcha) return;
    const script = document.createElement("script");
    script.src = `https://www.google.com/recaptcha/api.js?render=${RECAPTCHA_SITE_KEY}`;
    script.async = true;
    document.head.appendChild(script);
  }, []);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
  }, [theme]);

  useEffect(() => {
    document.documentElement.dataset.accent = accent;
    localStorage.setItem("mundial-accent", accent);
  }, [accent]);

  useEffect(() => {
    localStorage.setItem("mundial-view", activeView);
  }, [activeView]);

  useEffect(() => {
    if (selectedRoomId) {
      loadOverview(selectedRoomId).catch((error) => handleRequestError(error));
      loadAiInsights(selectedRoomId).catch((error) => handleRequestError(error));
    }
  }, [selectedRoomId, token, handleRequestError]);

  useEffect(() => {
    if (!token || !selectedCountry) return;
    let cancelled = false;
    setCountrySquad([]);
    setSelectedPlayer(null);
    setSquadSearch("");
    setSquadLoading(true);
    request<{ players: any[] }>(`/countries/${encodeURIComponent(selectedCountry)}/squad`, {}, token)
      .then((data) => {
        if (!cancelled) setCountrySquad(data.players);
      })
      .catch((error) => {
        if (!cancelled) handleRequestError(error);
      })
      .finally(() => {
        if (!cancelled) setSquadLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [selectedCountry, token, handleRequestError]);

  const countriesList = useMemo(() => {
    // Lista blanca: solo nombres que resuelven a una bandera de pais conocida.
    // Asi nunca se cuelan codigos de llaves ("1A", "W73"), "Por confirmar" ni
    // cualquier texto raro que llegue del proveedor en futuros syncs.
    return (Array.from(new Set(visibleMatches.flatMap((m) => [m.homeTeam, m.awayTeam]).filter(Boolean))) as string[])
      .filter(
        (name) =>
          !PLACEHOLDER_TEAM_CODE.test(name) && flagUrlForMatchTeam(name, null) !== undefined
      )
      .sort((a, b) => countryDisplayName(a).localeCompare(countryDisplayName(b), "es"));
  }, [visibleMatches]);

  const filteredSquad = useMemo(() => {
    const fold = (value: string) =>
      value.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "");
    const term = fold(squadSearch.trim());
    if (!term) return countrySquad;
    return countrySquad.filter((p: any) =>
      fold(`${p.playerName} ${p.club ?? ""}`).includes(term)
    );
  }, [countrySquad, squadSearch]);

  const playersByPosition = useMemo(() => {
    const groups: Record<string, any[]> = {
      Arqueros: [],
      Defensas: [],
      Mediocampistas: [],
      Delanteros: []
    };
    for (const p of filteredSquad) {
      const pos = p.position;
      if (pos === "Arquero") groups.Arqueros.push(p);
      else if (pos === "Defensa") groups.Defensas.push(p);
      else if (pos === "Mediocampista") groups.Mediocampistas.push(p);
      else if (pos === "Delantero") groups.Delanteros.push(p);
      else groups.Mediocampistas.push(p);
    }
    return groups;
  }, [filteredSquad]);

  useEffect(() => {
    if (countriesList.length > 0 && !selectedCountry) {
      setSelectedCountry(countriesList[0]);
    }
  }, [countriesList, selectedCountry]);

  useEffect(() => {
    if (aiInsights?.matches && aiInsights.matches.length > 0 && !selectedAiMatchId) {
      const firstScheduled = aiInsights.matches.find((m) => m.status === "SCHEDULED");
      setSelectedAiMatchId(firstScheduled?.id ?? aiInsights.matches[0].id);
    }
  }, [aiInsights, selectedAiMatchId]);

  const applySession = (data: { token: string; user: User }) => {
    localStorage.setItem("mundial-token", data.token);
    localStorage.setItem("mundial-user", JSON.stringify(data.user));
    setToken(data.token);
    setUser(data.user);
  };

  const loginWithGoogle = async (credential: string) => {
    try {
      const data = await request<{ token: string; user: User }>(
        "/auth/google",
        {
          method: "POST",
          body: JSON.stringify({
            credential,
            captchaToken: await getCaptchaToken("google_login")
          })
        }
      );
      applySession(data);
      navigate("/");
    } catch (error) {
      showMessage((error as Error).message);
    }
  };

  const handleEmailLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setAuthLoading(true);
    try {
      const data = await request<{ token: string; user: User }>("/auth/login", {
        method: "POST",
        body: JSON.stringify({
          email: form.get("email"),
          password: form.get("password")
        })
      });
      applySession(data);
      navigate("/");
    } catch (error) {
      showMessage((error as Error).message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegisterRequest = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email") ?? "").trim().toLowerCase();
    setAuthLoading(true);
    try {
      const data = await request<{ message: string; devCode?: string }>(
        "/auth/register/request",
        {
          method: "POST",
          body: JSON.stringify({
            name: form.get("name"),
            email,
            password: form.get("password"),
            captchaToken: await getCaptchaToken("register")
          })
        }
      );
      setPendingVerifyEmail(email);
      setDevCodeHint(data.devCode ?? null);
      setAuthMode("verify");
      showMessage(data.message);
    } catch (error) {
      showMessage((error as Error).message);
    } finally {
      setAuthLoading(false);
    }
  };

  const handleRegisterVerify = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setAuthLoading(true);
    try {
      const data = await request<{ token: string; user: User }>(
        "/auth/register/verify",
        {
          method: "POST",
          body: JSON.stringify({
            email: pendingVerifyEmail,
            code: form.get("code")
          })
        }
      );
      setDevCodeHint(null);
      applySession(data);
      navigate("/");
    } catch (error) {
      showMessage((error as Error).message);
    } finally {
      setAuthLoading(false);
    }
  };

  const createRoom = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const target = event.currentTarget;
    const form = new FormData(target);
    try {
      const room = await request<Room>(
        "/rooms",
        { method: "POST", body: JSON.stringify({ name: form.get("name") }) },
        token
      );
      setRooms((current) => [room, ...current]);
      setSelectedRoomId(room.id);
      target.reset();
    } catch (error) {
      showMessage((error as Error).message);
    }
  };

  const joinRoom = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const target = event.currentTarget;
    const form = new FormData(target);
    try {
      const room = await request<Room>(
        "/rooms/join",
        {
          method: "POST",
          body: JSON.stringify({ inviteCode: form.get("inviteCode") })
        },
        token
      );
      await loadRooms();
      setSelectedRoomId(room.id);
      target.reset();
    } catch (error) {
      showMessage((error as Error).message);
    }
  };

  const leaveRoom = async (roomId: string, roomName: string) => {
    if (!window.confirm(`¿Salir de la sala "${roomName}"?`)) return;
    try {
      await request(`/rooms/${roomId}/members/me`, { method: "DELETE" }, token);
      const remaining = rooms.filter((r) => r.id !== roomId);
      setRooms(remaining);
      if (selectedRoomId === roomId) {
        const personal = remaining.find((r) => r.name === "Mis predicciones");
        const next = personal?.id ?? remaining[0]?.id ?? "";
        setSelectedRoomId(next);
        if (!next) setOverview(null);
      }
      showMessage("Saliste de la sala");
    } catch (error) {
      showMessage((error as Error).message);
    }
  };

  const submitPrediction = async (
    matchId: string,
    event: FormEvent<HTMLFormElement>
  ) => {
    event.preventDefault();
    const targetRoomId = selectedRoomId || rooms.find((r) => r.name === "Mis predicciones")?.id;
    if (!targetRoomId) {
      showMessage("Unete a una sala para guardar adivinaciones");
      return;
    }
    const form = new FormData(event.currentTarget);
    try {
      await request(
        `/rooms/${targetRoomId}/matches/${matchId}/predictions`,
        {
          method: "POST",
          body: JSON.stringify({
            homeScore: Number(form.get("homeScore")),
            awayScore: Number(form.get("awayScore"))
          })
        },
        token
      );
      await loadOverview(targetRoomId);
      showMessage("Prediccion guardada");
    } catch (error) {
      showMessage((error as Error).message);
    }
  };

  const handleSyncCalendar = async () => {
    setSyncing(true);
    try {
      await request("/matches/sync", { method: "POST" }, token);
      showMessage("Calendario sincronizado con éxito");
      await loadMatches();
      if (selectedRoomId) {
        await loadOverview(selectedRoomId);
        await loadAiInsights(selectedRoomId);
      }
    } catch (error) {
      showMessage((error as Error).message);
    } finally {
      setSyncing(false);
    }
  };
  const logout = () => {
    clearSession("/login");
  };

  if (!token || !user) {
    return (
      <main className="auth-shell landing-shell landing-page">
        <div className="auth-atmosphere" aria-hidden="true" />

        <header className="landing-nav">
          <div className="brand-mark">
            <img src={appLogo} alt="" />
            <span>Mundial Predictor 2026</span>
          </div>
          <nav className="landing-links" aria-label="Secciones de la pagina">
            <a href="#como-funciona">Como funciona</a>
            <a href="#puntos">Puntos</a>
            <a href="#funciones">Funciones</a>
            <a href="#faq">Preguntas</a>
          </nav>
          <div className="landing-nav-actions">
            <button className="theme-button" onClick={toggleTheme} type="button">
              {theme === "dark" ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
              {theme === "dark" ? "Claro" : "Oscuro"}
            </button>
            <a className="nav-cta" href="#acceso">
              <LogIn size={16} aria-hidden="true" />
              Entrar
            </a>
          </div>
        </header>

        <section className="auth-card landing-card">
          <div className="auth-grid google-auth-grid landing-grid">
            <div className="landing-hero">
              <span className="route-pill">
                <Trophy size={16} aria-hidden="true" />
                USA · Canada · Mexico — Junio 2026
              </span>
              <h1>Predice cada partido. Sube en el ranking. Presume el titulo.</h1>
              <p className="auth-kicker">
                La forma mas divertida de vivir el Mundial 2026: pronostica resultados,
                acumula puntos con un sistema de reglas claro y compite en salas
                privadas con tus amigos.
              </p>
              <div className="hero-ctas">
                <a className="cta-primary" href="#acceso" onClick={() => setAuthMode("register")}>
                  <UserPlus size={17} aria-hidden="true" />
                  Crear cuenta gratis
                </a>
                <a className="cta-ghost" href="#como-funciona">Ver como funciona</a>
              </div>
              <ul className="landing-features">
                <li>
                  <Goal size={18} aria-hidden="true" />
                  <span>
                    <strong>Marcador exacto = 5 pts</strong>, ganador correcto = 3 pts,
                    diferencia de gol = 2 pts
                  </span>
                </li>
                <li>
                  <Crown size={18} aria-hidden="true" />
                  <span>
                    <strong>Bono de racha:</strong> +2 pts extra cada 3 aciertos seguidos
                  </span>
                </li>
                <li>
                  <Users size={18} aria-hidden="true" />
                  <span>
                    <strong>Salas privadas:</strong> crea o unete con un codigo de invitacion
                  </span>
                </li>
                <li>
                  <ChartNoAxesColumnIncreasing size={18} aria-hidden="true" />
                  <span>
                    <strong>Analisis con IA</strong> de cada partido y de tus pronosticos
                  </span>
                </li>
              </ul>
              <div className="landing-stats">
                <div>
                  <strong>104</strong>
                  <span>Partidos</span>
                </div>
                <div>
                  <strong>48</strong>
                  <span>Selecciones</span>
                </div>
                <div>
                  <strong>16</strong>
                  <span>Sedes</span>
                </div>
                <div>
                  <strong>3</strong>
                  <span>Paises anfitriones</span>
                </div>
              </div>
            </div>
            <section className="google-panel auth-panel" id="acceso">
              <span className="route-pill">
                <KeyRound size={16} aria-hidden="true" />
                {authMode === "verify" ? "Verifica tu correo" : "Inicio de sesion"}
              </span>

              {authMode !== "verify" && (
                <div className="auth-tabs">
                  <button
                    type="button"
                    className={authMode === "login" ? "active" : ""}
                    onClick={() => setAuthMode("login")}
                  >
                    <LogIn size={16} aria-hidden="true" />
                    Iniciar sesion
                  </button>
                  <button
                    type="button"
                    className={authMode === "register" ? "active" : ""}
                    onClick={() => setAuthMode("register")}
                  >
                    <UserPlus size={16} aria-hidden="true" />
                    Crear cuenta
                  </button>
                </div>
              )}

              {authMode === "login" && (
                <>
                  <h1>Bienvenido de nuevo</h1>
                  <p className="auth-kicker">
                    Ingresa con tu correo y contraseña, o usa Google si ya vinculaste tu cuenta.
                  </p>
                  <form className="auth-form" onSubmit={handleEmailLogin}>
                    <label>
                      Correo
                      <input type="email" name="email" placeholder="tu@correo.com" required autoComplete="email" />
                    </label>
                    <label>
                      Contraseña
                      <input type="password" name="password" placeholder="••••••••" required autoComplete="current-password" />
                    </label>
                    <button type="submit" disabled={authLoading}>
                      <LogIn size={16} aria-hidden="true" />
                      {authLoading ? "Ingresando..." : "Iniciar sesion"}
                    </button>
                  </form>
                </>
              )}

              {authMode === "register" && (
                <>
                  <h1>Crea tu cuenta</h1>
                  <p className="auth-kicker">
                    Te enviaremos un codigo de verificacion a tu correo para confirmar tu cuenta.
                  </p>
                  <form className="auth-form" onSubmit={handleRegisterRequest}>
                    <label>
                      Nombre
                      <input type="text" name="name" placeholder="Tu nombre" required maxLength={120} autoComplete="name" />
                    </label>
                    <label>
                      Correo
                      <input type="email" name="email" placeholder="tu@correo.com" required autoComplete="email" />
                    </label>
                    <label>
                      Contraseña
                      <input type="password" name="password" placeholder="Minimo 8 caracteres" required minLength={8} autoComplete="new-password" />
                    </label>
                    <button type="submit" disabled={authLoading}>
                      <Mail size={16} aria-hidden="true" />
                      {authLoading ? "Enviando..." : "Enviar codigo de verificacion"}
                    </button>
                  </form>
                </>
              )}

              {authMode === "verify" && (
                <>
                  <h1>Revisa tu correo</h1>
                  <p className="auth-kicker">
                    Enviamos un codigo de 6 digitos a <strong>{pendingVerifyEmail}</strong>.
                    Ingresalo para activar tu cuenta.
                  </p>
                  {devCodeHint && (
                    <p className="dev-hint">
                      Modo desarrollo: tu codigo es <strong>{devCodeHint}</strong>
                    </p>
                  )}
                  <form className="auth-form" onSubmit={handleRegisterVerify}>
                    <label>
                      Codigo de verificacion
                      <input
                        type="text"
                        name="code"
                        placeholder="123456"
                        required
                        inputMode="numeric"
                        pattern="\d{6}"
                        maxLength={6}
                        autoComplete="one-time-code"
                      />
                    </label>
                    <button type="submit" disabled={authLoading}>
                      <ShieldCheck size={16} aria-hidden="true" />
                      {authLoading ? "Verificando..." : "Verificar y entrar"}
                    </button>
                  </form>
                  <button
                    type="button"
                    className="auth-back"
                    onClick={() => {
                      setAuthMode("register");
                      setDevCodeHint(null);
                    }}
                  >
                    <ArrowLeft size={14} aria-hidden="true" />
                    Volver
                  </button>
                </>
              )}

              {authMode !== "verify" && (
                <>
                  <div className="auth-divider">
                    <span>o continua con</span>
                  </div>
                  <div className="google-button-wrap">
                    {GOOGLE_CLIENT_ID ? (
                      <GoogleLogin
                        onSuccess={(response) => {
                          if (response.credential) {
                            loginWithGoogle(response.credential);
                          } else {
                            showMessage("Google no devolvio credencial");
                          }
                        }}
                        onError={() => showMessage("No se pudo iniciar con Google")}
                        useOneTap
                      />
                    ) : (
                      <div className="google-missing">
                        <ShieldCheck size={20} aria-hidden="true" />
                        Configura VITE_GOOGLE_CLIENT_ID para habilitar el acceso con Google.
                      </div>
                    )}
                  </div>
                  <p className="auth-footnote">
                    Si ya tienes una cuenta de Google con este mismo correo, se vinculara automaticamente.
                  </p>
                </>
              )}
            </section>
          </div>
        </section>

        <section className="landing-section" id="como-funciona">
          <h2>¿Como funciona?</h2>
          <p className="section-lead">
            En tres pasos ya estas compitiendo. Sin pagos, sin instalaciones: solo tu correo y tus pronosticos.
          </p>
          <div className="steps-grid">
            <article className="step-card">
              <span className="step-number">1</span>
              <h3>Crea tu cuenta</h3>
              <p>
                Registrate con tu correo (te enviamos un codigo de verificacion) o entra
                directo con Google. Tu sala personal se crea automaticamente.
              </p>
            </article>
            <article className="step-card">
              <span className="step-number">2</span>
              <h3>Pronostica los partidos</h3>
              <p>
                Elige el marcador de cualquiera de los 104 partidos del calendario real.
                Puedes editar tu pronostico hasta 10 minutos antes del inicio.
              </p>
            </article>
            <article className="step-card">
              <span className="step-number">3</span>
              <h3>Compite y presume</h3>
              <p>
                Crea una sala privada, comparte el codigo con tus amigos y sigue el
                ranking en vivo a medida que caen los resultados.
              </p>
            </article>
          </div>
        </section>

        <section className="landing-section" id="puntos">
          <h2>Sistema de puntos claro</h2>
          <p className="section-lead">
            Nada de formulas escondidas: estas son todas las reglas con las que se calcula tu puntaje.
          </p>
          <div className="points-grid">
            <article className="point-card">
              <strong>5</strong>
              <h3>Marcador exacto</h3>
              <p>Aciertas el resultado tal cual (2-1 y fue 2-1).</p>
            </article>
            <article className="point-card">
              <strong>3</strong>
              <h3>Ganador correcto</h3>
              <p>Aciertas quien gana (o el empate), sin el marcador exacto.</p>
            </article>
            <article className="point-card">
              <strong>+2</strong>
              <h3>Diferencia de gol</h3>
              <p>Ademas del ganador, aciertas la diferencia de goles.</p>
            </article>
            <article className="point-card">
              <strong>+2</strong>
              <h3>Bono de racha</h3>
              <p>Cada 3 aciertos de ganador consecutivos.</p>
            </article>
            <article className="point-card">
              <strong>+1</strong>
              <h3>Pronostico anticipado</h3>
              <p>Si cargas tu prediccion con mas de 24 horas de anticipacion.</p>
            </article>
          </div>
        </section>

        <section className="landing-section" id="funciones">
          <h2>Todo lo que incluye</h2>
          <p className="section-lead">
            Una plataforma completa para vivir el Mundial 2026 con datos reales.
          </p>
          <div className="features-grid">
            <article className="feature-card">
              <CalendarDays size={22} aria-hidden="true" />
              <h3>Calendario oficial</h3>
              <p>Los 104 partidos reales con fase, grupo, sede, estadio y hora local.</p>
            </article>
            <article className="feature-card">
              <RefreshCw size={22} aria-hidden="true" />
              <h3>Resultados en tiempo real</h3>
              <p>Marcadores y estados se actualizan automaticamente durante el torneo.</p>
            </article>
            <article className="feature-card">
              <Users size={22} aria-hidden="true" />
              <h3>Salas privadas</h3>
              <p>Crea tu liga con amigos con un codigo de invitacion y ranking propio.</p>
            </article>
            <article className="feature-card">
              <ChartNoAxesColumnIncreasing size={22} aria-hidden="true" />
              <h3>Analisis con IA</h3>
              <p>Insights por partido para apoyar tu pronostico antes de jugartela.</p>
            </article>
            <article className="feature-card">
              <Medal size={22} aria-hidden="true" />
              <h3>Plantillas reales</h3>
              <p>Los 26 convocados de cada una de las 48 selecciones, con foto, club y edad.</p>
            </article>
            <article className="feature-card">
              <ShieldCheck size={22} aria-hidden="true" />
              <h3>Cuenta segura</h3>
              <p>Verificacion por codigo al correo y acceso con Google vinculado.</p>
            </article>
          </div>
        </section>

        <section className="landing-section landing-faq" id="faq">
          <h2>Preguntas frecuentes</h2>
          <div className="faq-list">
            <details>
              <summary>¿Cuesta algo participar?</summary>
              <p>
                No. Es un proyecto educativo: no hay pagos, premios en dinero ni apuestas.
                Se juega por puntos y por el orgullo de ganarle a tus amigos.
              </p>
            </details>
            <details>
              <summary>¿Hasta cuando puedo enviar mi pronostico?</summary>
              <p>
                Cada partido se cierra 10 minutos antes de su hora de inicio. Hasta ese
                momento puedes crear o editar tu prediccion las veces que quieras.
              </p>
            </details>
            <details>
              <summary>¿Como juego con mis amigos?</summary>
              <p>
                Crea una sala desde tu panel, comparte el codigo de invitacion de 6
                caracteres y listo: todos los miembros compiten en un ranking propio.
              </p>
            </details>
            <details>
              <summary>¿Que pasa con los partidos que dicen "Ganador Partido 73"?</summary>
              <p>
                Son las llaves de eliminatorias: los rivales se definen cuando termina la
                fase de grupos. El calendario se actualiza solo cuando los cruces existan.
              </p>
            </details>
          </div>
        </section>

        <footer className="landing-footer">
          <div className="footer-grid">
            <div className="footer-brand">
              <div className="brand-mark">
                <img src={appLogo} alt="" />
                <span>Mundial Predictor 2026</span>
              </div>
              <p>
                La plataforma de pronosticos para el Mundial FIFA 2026. Datos reales,
                puntos claros y salas privadas para competir con tu gente.
              </p>
            </div>
            <div className="footer-col">
              <h4>Producto</h4>
              <a href="#como-funciona">Como funciona</a>
              <a href="#puntos">Sistema de puntos</a>
              <a href="#funciones">Funciones</a>
              <a href="#acceso">Crear cuenta</a>
            </div>
            <div className="footer-col">
              <h4>El torneo</h4>
              <span>104 partidos · 48 selecciones</span>
              <span>16 sedes en 3 paises</span>
              <span>11 de junio — 19 de julio 2026</span>
            </div>
            <div className="footer-col">
              <h4>Proyecto</h4>
              <span>Laboratorio Tecsup</span>
              <span>React · Express · PostgreSQL</span>
              <span>Docker + Nginx load balancer</span>
            </div>
          </div>
          <div className="footer-bottom">
            <span>© 2026 Mundial Predictor — Proyecto educativo, sin dinero real involucrado.</span>
            <a href="#top" onClick={(e) => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); }}>
              Volver arriba ↑
            </a>
          </div>
        </footer>

        {message && <div className="toast">{message}</div>}
      </main>
    );
  }



  return (
    <main className="app-shell app-v2">
      <section className="content">
        <header className="topbar topbar-v2">
          <div className="topbar-brand">
            <img src={appLogo} alt="" />
            <div>
              <h1>{overview?.room.name ?? "Mundial Predictor"}</h1>
              <code>
                {overview ? `Sala: ${overview.room.inviteCode}` : "Mundial 2026"}
              </code>
            </div>
          </div>
          <div className="topbar-tools">
            <div className="accent-picker" role="group" aria-label="Color de acento">
              {[
                { key: "esmeralda", label: "Esmeralda" },
                { key: "oceano", label: "Océano" },
                { key: "violeta", label: "Violeta" },
                { key: "fuego", label: "Fuego" }
              ].map((option) => (
                <button
                  key={option.key}
                  type="button"
                  className={`accent-dot accent-${option.key}${accent === option.key ? " active" : ""}`}
                  onClick={() => setAccent(option.key)}
                  title={`Acento ${option.label}`}
                  aria-label={`Acento ${option.label}`}
                />
              ))}
            </div>
            <button
              className={`icon-button ${syncing ? "spin-animation" : ""}`}
              onClick={handleSyncCalendar}
              disabled={syncing}
              title="Actualizar datos"
            >
              <RefreshCw size={18} aria-hidden="true" className={syncing ? "spin" : ""} />
            </button>
            <button className="theme-button" onClick={toggleTheme} type="button">
              {theme === "dark" ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
              {theme === "dark" ? "Claro" : "Oscuro"}
            </button>
            <button
              type="button"
              className="topbar-user"
              onClick={() => setActiveView("rooms")}
              title={`${displayName(user.name, user.email)} — ver salas y perfil`}
            >
              <span className="user-initial" aria-hidden="true">
                {displayName(user.name, user.email).charAt(0).toUpperCase()}
              </span>
              <span className="topbar-user-name">{displayName(user.name, user.email)}</span>
            </button>
            <button className="icon-button" onClick={logout} title="Cerrar sesion" type="button">
              <LogOut size={18} aria-hidden="true" />
            </button>
          </div>
        </header>

        <nav className="view-switcher" aria-label="Apartados">
          {[
            { key: "home" as const, label: "Inicio", icon: <House size={16} aria-hidden="true" /> },
            { key: "matches" as const, label: "Partidos", icon: <CalendarDays size={16} aria-hidden="true" /> },
            { key: "predictions" as const, label: "Mis pronosticos", icon: <Target size={16} aria-hidden="true" /> },
            { key: "ranking" as const, label: "Ranking", icon: <Medal size={16} aria-hidden="true" /> },
            { key: "players" as const, label: "Futbolistas", icon: <Users size={16} aria-hidden="true" /> },
            { key: "ai" as const, label: "Analisis IA", icon: <ChartNoAxesColumnIncreasing size={16} aria-hidden="true" /> },
            { key: "rooms" as const, label: "Salas", icon: <KeyRound size={16} aria-hidden="true" /> }
          ].map((view) => (
            <button
              key={view.key}
              type="button"
              className={activeView === view.key ? "active" : ""}
              onClick={() => setActiveView(view.key)}
            >
              {view.icon}
              {view.label}
              {view.key === "matches" && liveMatch && <span className="live-dot" aria-hidden="true" />}
            </button>
          ))}
        </nav>

        {activeView === "home" && (
        <section className="tournament-hero" aria-label="Panel del torneo">
          <div className="bunting" aria-hidden="true">
            <span />
            <span />
            <span />
            <span />
            <span />
          </div>
          <div>
            <span className="route-pill">
              <Trophy size={16} aria-hidden="true" />
              USA / Canada / Mexico
            </span>
            <h2>Mundial 2026, salas y pronosticos en vivo</h2>
            <p>
              Calendario visible para todos, puntos por reglas del documento y
              estadisticas reales de futbolistas cuando el fixture externo este conectado.
            </p>
          </div>
          <div className="next-match-card">
            {liveMatch ? (
              <>
                <small className="live-indicator">
                  <span className="live-dot" aria-hidden="true" />
                  En juego ahora
                </small>
                <strong>
                  {teamDisplayName(liveMatch.homeTeam)} vs {teamDisplayName(liveMatch.awayTeam)}
                </strong>
                <span>
                  {liveMatch.homeScore !== null && liveMatch.awayScore !== null
                    ? `Marcador parcial: ${liveMatch.homeScore} - ${liveMatch.awayScore}`
                    : `Comenzo hace ${Math.max(1, Math.floor((now - new Date(liveMatch.startsAt).getTime()) / 60000))} min`}
                </span>
              </>
            ) : (
              <>
                <small>Proximo partido</small>
                <strong>
                  {nextMatch
                    ? `${teamDisplayName(nextMatch.homeTeam)} vs ${teamDisplayName(nextMatch.awayTeam)}`
                    : "Sin partidos"}
                </strong>
                <span>
                  {nextMatch
                    ? `${formatCountdown(new Date(nextMatch.startsAt).getTime() - now)} · ${new Date(nextMatch.startsAt).toLocaleString("es-PE", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" })}`
                    : "Pendiente de calendario"}
                </span>
              </>
            )}
          </div>
        </section>
        )}

        {activeView === "home" && carouselMatches.length > 0 && (
          <section className="matches-carousel" aria-label="Proximos partidos">
            <div className="matches-carousel-track">
              {[...carouselMatches, ...carouselMatches].map((match, index) => {
                const homeFlag = flagUrlForMatchTeam(match.homeTeam, match.homeTeamCode);
                const awayFlag = flagUrlForMatchTeam(match.awayTeam, match.awayTeamCode);
                return (
                  <article className="carousel-card" key={`carousel-${match.id}-${index}`}>
                    <span className="carousel-stage">
                      {match.matchNumber ? `#${match.matchNumber}` : ""}
                      {match.stage ? ` · ${STAGE_LABEL[match.stage] ?? match.stage}` : ""}
                    </span>
                    <div className="carousel-teams">
                      <span className="carousel-team">
                        {homeFlag && <img src={homeFlag} alt="" />}
                        {teamDisplayName(match.homeTeam)}
                      </span>
                      <em>vs</em>
                      <span className="carousel-team">
                        {awayFlag && <img src={awayFlag} alt="" />}
                        {teamDisplayName(match.awayTeam)}
                      </span>
                    </div>
                    <span className="carousel-date">
                      {new Date(match.startsAt).toLocaleDateString("es-PE", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit"
                      })}
                    </span>
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {activeView === "home" && (
          <>
            <section className="summary-strip" aria-label="Resumen de sala">
              <article>
                <CalendarDays size={20} aria-hidden="true" />
                <span>Partidos</span>
                <strong>{matchCount}</strong>
              </article>
              <article>
                <Target size={20} aria-hidden="true" />
                <span>Mis pronosticos</span>
                <strong>{predictedCount}</strong>
              </article>
              <article>
                <Users size={20} aria-hidden="true" />
                <span>Participantes</span>
                <strong>{overview ? roomMembers : rooms.length}</strong>
              </article>
              <article>
                <Crown size={20} aria-hidden="true" />
                <span>Lider actual</span>
                <strong>{leader ? `${leader.points} pts` : "0 pts"}</strong>
              </article>
            </section>

            <div className="home-grid">
              <section className="panel home-panel">
                <div className="panel-heading">
                  <h2>Top del ranking</h2>
                  <span>{overview?.leaderboard.length ?? 0}</span>
                </div>
                <div className="leaderboard">
                  {(overview?.leaderboard ?? []).slice(0, 3).map((row, index) => {
                    const rank = row.position ?? index + 1;
                    return (
                      <div className={`leaderboard-row podium-${rank}`} key={`top-${row.email}`}>
                        <strong><Medal size={16} aria-hidden="true" /></strong>
                        <span>
                          <b>{displayName(row.name, row.email)}</b>
                          <small>{row.predictions} jugadas</small>
                        </span>
                        <b>{row.points} pts</b>
                      </div>
                    );
                  })}
                  {(overview?.leaderboard.length ?? 0) === 0 && (
                    <p className="empty">Aun no hay predicciones en esta sala.</p>
                  )}
                </div>
                <button type="button" className="view-all" onClick={() => setActiveView("ranking")}>
                  Ver ranking completo
                </button>
              </section>

              <section className="panel home-panel">
                <div className="panel-heading">
                  <h2>Accesos rapidos</h2>
                </div>
                <div className="quick-grid">
                  <button type="button" className="quick-card" onClick={() => setActiveView("matches")}>
                    <CalendarDays size={20} aria-hidden="true" />
                    <strong>Pronosticar partidos</strong>
                    <span>{matchCount - predictedCount > 0 ? `${matchCount - predictedCount} sin pronostico` : "Todo pronosticado"}</span>
                  </button>
                  <button type="button" className="quick-card" onClick={() => setActiveView("predictions")}>
                    <Target size={20} aria-hidden="true" />
                    <strong>Mis pronosticos</strong>
                    <span>{predictedCount} guardados</span>
                  </button>
                  <button type="button" className="quick-card" onClick={() => setActiveView("players")}>
                    <Users size={20} aria-hidden="true" />
                    <strong>Futbolistas</strong>
                    <span>{countriesList.length} selecciones</span>
                  </button>
                  <button type="button" className="quick-card" onClick={() => setActiveView("ai")}>
                    <ChartNoAxesColumnIncreasing size={20} aria-hidden="true" />
                    <strong>Analisis IA</strong>
                    <span>Probabilidades por partido</span>
                  </button>
                </div>
              </section>
            </div>
          </>
        )}

        {activeView === "matches" && (
            <section className="panel matches-panel view-panel" id="matches">
              <div className="panel-heading">
                <h2>
                  Partidos
                  {liveMatch && (
                    <span className="live-indicator panel-live">
                      <span className="live-dot" aria-hidden="true" />
                      En vivo
                    </span>
                  )}
                </h2>
                <span>{predictedCount}/{matchCount}</span>
              </div>
              <div className="match-filters">
                <div className="filter-search">
                  <Search size={14} aria-hidden="true" />
                  <input
                    type="search"
                    placeholder="Buscar selección..."
                    value={matchSearch}
                    onChange={(event) => setMatchSearch(event.target.value)}
                    aria-label="Buscar partido por selección"
                  />
                </div>
                <select
                  value={matchStageFilter}
                  onChange={(event) => setMatchStageFilter(event.target.value)}
                  aria-label="Filtrar por fase"
                >
                  <option value="ALL">Todas las fases</option>
                  {availableStages.map((stage) => (
                    <option key={stage} value={stage}>
                      {STAGE_LABEL[stage] ?? stage}
                    </option>
                  ))}
                </select>
                <select
                  value={matchStatusFilter}
                  onChange={(event) => setMatchStatusFilter(event.target.value as typeof matchStatusFilter)}
                  aria-label="Filtrar por estado"
                >
                  <option value="ALL">Todos</option>
                  <option value="SCHEDULED">Programados</option>
                  <option value="FINISHED">Finalizados</option>
                  <option value="PREDICTED">Con pronóstico</option>
                  <option value="UNPREDICTED">Sin pronóstico</option>
                </select>
              </div>
              <div className="match-list">
                {filteredMatches.map((match) => {
                  const prediction = selectedPredictionMap.get(match.id);
                  const homeFlag = flagUrlForMatchTeam(match.homeTeam, match.homeTeamCode);
                  const awayFlag = flagUrlForMatchTeam(match.awayTeam, match.awayTeamCode);
                  const matchLabel = [
                    match.matchNumber ? `#${match.matchNumber}` : undefined,
                    match.stage ? STAGE_LABEL[match.stage] : "Partido",
                    match.groupName
                  ].filter(Boolean).join(" / ");

                  let resultBadge: { label: string; variant: "exact" | "hit" | "miss" } | null = null;
                  if (match.status === "FINISHED" && prediction && match.homeScore !== null && match.awayScore !== null) {
                    const isExact = prediction.homeScore === match.homeScore && prediction.awayScore === match.awayScore;
                    const actualDiff = match.homeScore - match.awayScore;
                    const predictedDiff = prediction.homeScore - prediction.awayScore;
                    const winnerCorrect = Math.sign(actualDiff) === Math.sign(predictedDiff);
                    resultBadge = isExact
                      ? { label: "Exacto", variant: "exact" }
                      : winnerCorrect
                        ? { label: "Acierto", variant: "hit" }
                        : { label: "Fallo", variant: "miss" };
                  }

                  return (
                    <article className={`match-card ${prediction ? "predicted-match" : ""}`} key={match.id}>
                      <div className="match-meta">
                        <span>{matchLabel}</span>
                        <strong>
                          {match.status === "FINISHED" ? (
                            `${match.homeScore} - ${match.awayScore}`
                          ) : isLiveMatch(match) ? (
                            <span className="live-indicator">
                              <span className="live-dot" aria-hidden="true" />
                              En juego
                            </span>
                          ) : (
                            "Programado"
                          )}
                        </strong>
                        {resultBadge && (
                          <span className={`result-badge result-${resultBadge.variant}`}>
                            {resultBadge.variant === "exact" && <Star size={12} aria-hidden="true" />}
                            {resultBadge.variant === "hit" && <Check size={12} aria-hidden="true" />}
                            {resultBadge.variant === "miss" && <X size={12} aria-hidden="true" />}
                            {resultBadge.label}
                          </span>
                        )}
                      </div>
                      <div className="teams">
                        <span>
                          {homeFlag && (
                            <img src={homeFlag} alt={`Bandera de ${teamDisplayName(match.homeTeam)}`} />
                          )}
                          {teamDisplayName(match.homeTeam)}
                        </span>
                        <em>vs</em>
                        <span>
                          {awayFlag && (
                            <img src={awayFlag} alt={`Bandera de ${teamDisplayName(match.awayTeam)}`} />
                          )}
                          {teamDisplayName(match.awayTeam)}
                        </span>
                      </div>
                      <div className="match-details">
                        <span>
                          <CalendarDays size={14} aria-hidden="true" />
                          {new Date(match.startsAt).toLocaleString()}
                        </span>
                        {(match.venue || match.city || match.country) && (
                          <span>
                            <MapPin size={14} aria-hidden="true" />
                            {[match.venue, match.city, match.country].filter(Boolean).join(" / ")}
                          </span>
                        )}
                      </div>
                      <form
                        key={`pred-${selectedRoomId}-${match.id}-${prediction?.id ?? 'none'}`}
                        onSubmit={(event) => submitPrediction(match.id, event)}
                      >
                        <input
                          name="homeScore"
                          type="number"
                          min="0"
                          max="30"
                          defaultValue={prediction?.homeScore ?? 0}
                          aria-label={`Goles de ${teamDisplayName(match.homeTeam)}`}
                          required
                        />
                        <span>-</span>
                        <input
                          name="awayScore"
                          type="number"
                          min="0"
                          max="30"
                          defaultValue={prediction?.awayScore ?? 0}
                          aria-label={`Goles de ${teamDisplayName(match.awayTeam)}`}
                          required
                        />
                        <button
                          type="submit"
                          title="Guardar adivinacion"
                        >
                          <Send size={16} aria-hidden="true" />
                        </button>
                      </form>
                      {prediction && (
                        <small className="points">
                          {prediction.pointsCalculated} pts acumulados en este partido
                        </small>
                      )}
                    </article>
                  );
                })}
                {visibleMatches.length === 0 && (
                  <p className="empty">Aun no hay partidos cargados.</p>
                )}
                {visibleMatches.length > 0 && filteredMatches.length === 0 && (
                  <p className="empty">Ningun partido coincide con el filtro.</p>
                )}
                {!overview && visibleMatches.length > 0 && (
                  <p className="empty">Unete a una sala para guardar adivinaciones y competir.</p>
                )}
              </div>
            </section>
        )}

        {activeView === "ai" && (
            <section className="panel ai-panel view-panel" id="ai-insights">
              <div className="panel-heading">
                <h2>Análisis & Predicciones con IA</h2>
                <span className="ai-badge">Gemini AI Engine</span>
              </div>

              {!aiInsights || aiInsights.matches.length === 0 ? (
                <div className="empty">
                  <p>No hay partidos programados o suficientes datos para generar análisis de IA en esta sala.</p>
                </div>
              ) : (() => {
                const activeAiMatch = aiInsights.matches.find((m) => m.id === selectedAiMatchId) ?? aiInsights.matches.find((m) => m.status === "SCHEDULED") ?? aiInsights.matches[0];
                const activeAiAnalysis = activeAiMatch ? aiInsights.analyses[activeAiMatch.id] : null;

                return (
                  <div className="ai-content">
                    {/* Selector de partidos para análisis IA */}
                    <div className="match-selector" aria-label="Seleccionar partido para análisis IA" style={{ marginBottom: "1.5rem" }}>
                      {aiInsights.matches.map((match) => (
                        <button
                          className={match.id === (activeAiMatch?.id) ? "active" : ""}
                          key={`ai-sel-${match.id}`}
                          onClick={() => setSelectedAiMatchId(match.id)}
                          type="button"
                        >
                          {teamDisplayName(match.homeTeam)} vs {teamDisplayName(match.awayTeam)}
                        </button>
                      ))}
                    </div>

                    {activeAiMatch && (
                      <article className="ai-match-card">
                        <div className="ai-match-header">
                          <span className="route-pill">Partido Analizado</span>
                          {activeAiMatch.venue && <span>{activeAiMatch.venue}</span>}
                        </div>

                        <div className="ai-teams">
                          <div className="ai-team">
                            {flagUrlForMatchTeam(activeAiMatch.homeTeam, activeAiMatch.homeTeamCode) && (
                              <img src={flagUrlForMatchTeam(activeAiMatch.homeTeam, activeAiMatch.homeTeamCode)} alt="" />
                            )}
                            <strong>{teamDisplayName(activeAiMatch.homeTeam)}</strong>
                          </div>
                          <div className="ai-vs">VS</div>
                          <div className="ai-team">
                            {flagUrlForMatchTeam(activeAiMatch.awayTeam, activeAiMatch.awayTeamCode) && (
                              <img src={flagUrlForMatchTeam(activeAiMatch.awayTeam, activeAiMatch.awayTeamCode)} alt="" />
                            )}
                            <strong>{teamDisplayName(activeAiMatch.awayTeam)}</strong>
                          </div>
                        </div>

                        {activeAiAnalysis && (
                          <div className="ai-prediction-details">
                            {/* Probabilidades de ganar */}
                            <div className="probability-section">
                              <h3>Probabilidad de Resultado</h3>
                              <div className="probability-bar">
                                <div 
                                  className="prob-segment home" 
                                  style={{ width: `${activeAiAnalysis.probabilities.homeWin}%` }}
                                  title={`Local: ${activeAiAnalysis.probabilities.homeWin}%`}
                                />
                                <div 
                                  className="prob-segment draw" 
                                  style={{ width: `${activeAiAnalysis.probabilities.draw}%` }}
                                  title={`Empate: ${activeAiAnalysis.probabilities.draw}%`}
                                />
                                <div 
                                  className="prob-segment away" 
                                  style={{ width: `${activeAiAnalysis.probabilities.awayWin}%` }}
                                  title={`Visitante: ${activeAiAnalysis.probabilities.awayWin}%`}
                                />
                              </div>
                              <div className="probability-labels">
                                <span className="label-home">Local: {activeAiAnalysis.probabilities.homeWin}%</span>
                                <span className="label-draw">Empate: {activeAiAnalysis.probabilities.draw}%</span>
                                <span className="label-away">Visitante: {activeAiAnalysis.probabilities.awayWin}%</span>
                              </div>
                            </div>

                            {/* Marcador esperado */}
                            <div className="score-section">
                              <h3>Marcador Esperado</h3>
                              <div className="expected-score">
                                <span>{activeAiAnalysis.expectedScore.homeScore}</span>
                                <em>-</em>
                                <span>{activeAiAnalysis.expectedScore.awayScore}</span>
                              </div>
                            </div>
                          </div>
                        )}
                      </article>
                    )}

                    {/* Insights de texto */}
                    {activeAiAnalysis && (
                      <article className="ai-insights-list">
                        <h3>Tácticas e Insights</h3>
                        <ul>
                          {activeAiAnalysis.textInsights.map((insight, idx) => (
                            <li key={idx}>
                              <span className="bullet-sparkle">✦</span>
                              <p>{insight}</p>
                            </li>
                          ))}
                        </ul>
                      </article>
                    )}

                    {/* Estadísticas de la Sala */}
                    <article className="ai-room-stats">
                      <h3>Tendencias de la Sala</h3>
                      <div className="room-stats-grid">
                        {aiInsights.roomStats.consensus && (
                          <div className="stat-card">
                            <small>Mayor Consenso</small>
                            <strong>{aiInsights.roomStats.consensus.option}</strong>
                            <span>{aiInsights.roomStats.consensus.matchLabel} ({aiInsights.roomStats.consensus.percentage}%)</span>
                          </div>
                        )}
                        {aiInsights.roomStats.underdog && (
                          <div className="stat-card">
                            <small>El Tapado</small>
                            <strong>{aiInsights.roomStats.underdog.name}</strong>
                            <span>{aiInsights.roomStats.underdog.accuracy}% de aciertos ({aiInsights.roomStats.underdog.points} pts)</span>
                          </div>
                        )}
                        <div className="stat-card">
                          <small>Promedio Sala</small>
                          <strong>{aiInsights.roomStats.averagePoints} pts</strong>
                          <span>Por participante</span>
                        </div>
                        <div className="stat-card">
                          <small>Predicciones Anticipadas</small>
                          <strong>{aiInsights.roomStats.earlyRate}%</strong>
                          <span>Hechas &gt;24h antes</span>
                        </div>
                      </div>
                    </article>
                  </div>
                );
              })()}
            </section>
        )}

        {activeView === "ranking" && (
          <section className="panel leaderboard-panel view-panel" id="ranking">
            <div className="panel-heading">
              <h2>Ranking de la sala</h2>
              <span>{overview?.leaderboard.length ?? 0}</span>
            </div>
            <p className="view-desc">
              Puntaje acumulado de cada participante con las reglas oficiales: exacto 5, ganador 3,
              diferencia +2, racha +2 y anticipo +1.
            </p>
            <div className="leaderboard">
              {overview?.leaderboard.map((row, index) => {
                const rank = row.position ?? index + 1;
                const maxPoints = Math.max(overview.leaderboard[0]?.points ?? 0, 1);
                const progress = Math.max(4, Math.round((row.points / maxPoints) * 100));
                return (
                  <div className={`leaderboard-row podium-${rank <= 3 ? rank : "rest"}`} key={row.email}>
                    <strong>
                      {rank <= 3 ? <Medal size={16} aria-hidden="true" /> : rank}
                    </strong>
                    <span>
                      <b>{displayName(row.name, row.email)}</b>
                      <small>{row.email}</small>
                      <i
                        className="points-bar"
                        style={{ width: `${progress}%` }}
                        aria-hidden="true"
                      />
                    </span>
                    <small>{row.predictions} jugadas</small>
                    <b>{row.points} pts</b>
                  </div>
                );
              })}
              {overview?.leaderboard.length === 0 && (
                <p className="empty">Aun no hay predicciones en esta sala.</p>
              )}
            </div>
          </section>
        )}

        {activeView === "players" && (
          <section className="panel view-panel" id="footballers">
            <div className="panel-heading">
              <h2>Futbolistas por país</h2>
              <span>{countriesList.length}</span>
            </div>
            <p className="view-desc">
              Plantel oficial de los 26 convocados de cada selección, con foto, club, edad y dorsal.
            </p>

            <div className="match-selector country-selector" aria-label="Seleccionar país">
              {countriesList.map((country) => {
                const flag = flagUrlForMatchTeam(country, null);
                return (
                  <button
                    className={country === selectedCountry ? "active" : ""}
                    key={`country-${country}`}
                    onClick={() => { setSelectedCountry(country); setSelectedPlayer(null); }}
                    type="button"
                  >
                    {flag && <img className="country-flag" src={flag} alt="" loading="lazy" />}
                    {countryDisplayName(country)}
                  </button>
                );
              })}
            </div>

            {selectedCountry && (
              <div className="squad-header">
                <div className="squad-country">
                  {flagUrlForMatchTeam(selectedCountry, null) && (
                    <img src={flagUrlForMatchTeam(selectedCountry, null)} alt="" />
                  )}
                  <div>
                    <h3>{countryDisplayName(selectedCountry)}</h3>
                    <span>
                      {squadLoading
                        ? "Cargando plantel oficial..."
                        : `${countrySquad.length} convocados · Plantel oficial 2026`}
                    </span>
                  </div>
                </div>
                <div className="squad-tools">
                  <div className="filter-search squad-search">
                    <Search size={15} aria-hidden="true" />
                    <input
                      value={squadSearch}
                      onChange={(event) => setSquadSearch(event.target.value)}
                      placeholder="Buscar jugador o club"
                      aria-label="Buscar jugador o club"
                    />
                  </div>
                  <div className="view-toggle" role="tablist" aria-label="Vista del plantel">
                    <button
                      type="button"
                      className={squadView === "pitch" ? "active" : ""}
                      onClick={() => setSquadView("pitch")}
                    >
                      Cancha
                    </button>
                    <button
                      type="button"
                      className={squadView === "list" ? "active" : ""}
                      onClick={() => setSquadView("list")}
                    >
                      Lista
                    </button>
                  </div>
                </div>
              </div>
            )}

            {squadLoading ? (
              <div className="squad-skeleton" aria-hidden="true">
                {Array.from({ length: 10 }).map((_, index) => (
                  <span className="skeleton-dot" key={`sk-${index}`} />
                ))}
              </div>
            ) : countrySquad.length === 0 ? (
              <p className="empty">
                {selectedCountry
                  ? `No se encontro la plantilla de ${countryDisplayName(selectedCountry)}. Intenta de nuevo en unos segundos.`
                  : "Elige un país para ver su plantilla."}
              </p>
            ) : (
              <div className={`formation-layout${squadView === "list" ? " list-mode" : ""}`}>
                {filteredSquad.length === 0 ? (
                  <p className="empty">Ningun jugador coincide con "{squadSearch}".</p>
                ) : squadView === "pitch" ? (
                  <div className="formation-pitch" aria-label="Cancha de formación">
                    <div className="pitch-center-circle" aria-hidden="true" />
                    <div className="pitch-halfway-line" aria-hidden="true" />
                    {[
                      { label: "Delanteros", short: "DEL", players: playersByPosition.Delanteros },
                      { label: "Mediocampistas", short: "MED", players: playersByPosition.Mediocampistas },
                      { label: "Defensas", short: "DEF", players: playersByPosition.Defensas },
                      { label: "Arqueros", short: "ARQ", players: playersByPosition.Arqueros }
                    ].map(({ label, short, players }) => players.length > 0 && (
                      <div className="pitch-row" key={label}>
                        <span className="pitch-row-label" title={label} aria-hidden="true">{short}</span>
                        {players.map((player: any) => (
                          <button
                            key={`${player.playerName}-${player.number}`}
                            className={`player-dot${selectedPlayer?.playerName === player.playerName ? " selected" : ""}${player.isStarter ? " starter" : ""}`}
                            onClick={() => setSelectedPlayer(selectedPlayer?.playerName === player.playerName ? null : player)}
                            title={`${player.playerName}${player.isStarter ? " (titular)" : ""}`}
                          >
                            <div className="player-dot-photo">
                              <img
                                src={player.photoUrl || `https://api.dicebear.com/9.x/micah/svg?seed=${encodeURIComponent(player.playerName)}`}
                                alt={player.playerName}
                                loading="lazy"
                              />
                            </div>
                            <span className="player-dot-name">
                              {player.playerName.split(" ").slice(-1)[0]}
                            </span>
                            {player.number && (
                              <span className="player-dot-number">#{player.number}</span>
                            )}
                          </button>
                        ))}
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="squad-list">
                    {[
                      { label: "Arqueros", players: playersByPosition.Arqueros },
                      { label: "Defensas", players: playersByPosition.Defensas },
                      { label: "Mediocampistas", players: playersByPosition.Mediocampistas },
                      { label: "Delanteros", players: playersByPosition.Delanteros }
                    ].map(({ label, players }) => players.length > 0 && (
                      <section key={`group-${label}`}>
                        <h4 className="squad-group-title">
                          {label} <span>({players.length})</span>
                        </h4>
                        <div className="squad-grid">
                          {players.map((player: any) => (
                            <button
                              key={`card-${player.playerName}-${player.number}`}
                              type="button"
                              className={`squad-card${selectedPlayer?.playerName === player.playerName ? " selected" : ""}`}
                              onClick={() => setSelectedPlayer(selectedPlayer?.playerName === player.playerName ? null : player)}
                            >
                              <img
                                src={player.photoUrl || `https://api.dicebear.com/9.x/micah/svg?seed=${encodeURIComponent(player.playerName)}`}
                                alt=""
                                loading="lazy"
                              />
                              <span className="squad-card-info">
                                <strong>{player.playerName}</strong>
                                <span>{player.club ?? "Club no informado"}</span>
                                <small className="squad-card-desc">
                                  {player.description ??
                                    [
                                      player.age ? `${player.age} años` : null,
                                      player.goals ? `${player.goals} goles` : null
                                    ].filter(Boolean).join(" · ") ??
                                    "Sin datos extra"}
                                </small>
                              </span>
                              <span className="squad-card-side">
                                {player.number != null && <b>#{player.number}</b>}
                                {player.captain ? <em>Capitán</em> : player.isStarter && <em>Titular</em>}
                              </span>
                            </button>
                          ))}
                        </div>
                      </section>
                    ))}
                  </div>
                )}

                {selectedPlayer && (
                  <aside className="player-bio-card">
                    <button
                      className="player-bio-close"
                      onClick={() => setSelectedPlayer(null)}
                      aria-label="Cerrar"
                    >×</button>
                    <div className="player-bio-photo">
                      <img
                        src={selectedPlayer.photoUrl || `https://api.dicebear.com/9.x/micah/svg?seed=${encodeURIComponent(selectedPlayer.playerName)}`}
                        alt={selectedPlayer.playerName}
                      />
                    </div>
                    <div className="player-bio-info">
                      <h3>{selectedPlayer.playerName}</h3>
                      <p className="player-bio-meta">
                        <span className={`pos-badge pos-${(selectedPlayer.position ?? "mediocampista").toLowerCase()}`}>
                          {selectedPlayer.position}
                        </span>
                        {selectedPlayer.number != null && (
                          <span className="pos-badge pos-dorsal">#{selectedPlayer.number}</span>
                        )}
                        {selectedPlayer.captain && (
                          <span className="pos-badge pos-titular">★ Capitán</span>
                        )}
                        {!selectedPlayer.captain && selectedPlayer.isStarter && (
                          <span className="pos-badge pos-titular">Titular</span>
                        )}
                      </p>
                      {selectedPlayer.description && (
                        <p className="player-bio-description">{selectedPlayer.description}</p>
                      )}
                      <dl className="player-bio-stats">
                        <div><dt>Goles 2026</dt><dd>{selectedPlayer.goals ?? "-"}</dd></div>
                        <div><dt>Edad</dt><dd>{selectedPlayer.age ?? "-"}</dd></div>
                        <div><dt>Dorsal</dt><dd>{selectedPlayer.number != null ? `#${selectedPlayer.number}` : "-"}</dd></div>
                        <div className="bio-stat-wide"><dt>Club</dt><dd>{selectedPlayer.club ?? "-"}</dd></div>
                      </dl>
                      {selectedPlayer.bio && (
                        <p className="player-bio-text">{selectedPlayer.bio}</p>
                      )}
                    </div>
                  </aside>
                )}
              </div>
            )}

          </section>
        )}

        {activeView === "predictions" && (
          <section className="panel view-panel" id="predictions">
            <div className="panel-heading">
              <h2>Mis pronosticos</h2>
              <ListChecks size={18} aria-hidden="true" />
            </div>
            <p className="view-desc">
              Todos tus marcadores guardados, su resultado real y los puntos que te dieron.
            </p>
            {overview && overview.myPredictions.length > 0 && (
              <div className="predictions-summary">
                <span>
                  Total acumulado: <b>{overview.myPredictions.reduce((sum, p) => sum + p.pointsCalculated, 0)} pts</b>
                </span>
                <span>
                  {overview.myPredictions.filter((p) => p.status === "FINISHED").length} de {overview.myPredictions.length} resueltos
                </span>
              </div>
            )}
            <div className="my-predictions">
              {overview?.myPredictions.map((prediction) => (
                <article className="prediction-row" key={prediction.id}>
                  <div>
                    <strong>
                      {teamDisplayName(prediction.homeTeam)} vs {teamDisplayName(prediction.awayTeam)}
                    </strong>
                    <small>{new Date(prediction.startsAt).toLocaleString()}</small>
                  </div>
                  <span>
                    {prediction.homeScore} - {prediction.awayScore}
                  </span>
                  <small>
                    {prediction.status === "FINISHED"
                      ? `Real: ${prediction.actualHomeScore} - ${prediction.actualAwayScore}`
                      : "Pendiente"}
                  </small>
                  <b>{prediction.pointsCalculated} pts</b>
                </article>
              ))}
              {overview?.myPredictions.length === 0 && (
                <p className="empty">Todavia no guardaste adivinaciones.</p>
              )}
            </div>
          </section>
        )}

        {activeView === "rooms" && (
          <div className="rooms-grid view-panel">
            <section className="panel">
              <div className="panel-heading">
                <h2>Tu perfil</h2>
              </div>
              <div className="user-chip profile-chip">
                <div className="user-initial" aria-hidden="true">
                  {displayName(user.name, user.email).charAt(0).toUpperCase()}
                </div>
                <strong>{displayName(user.name, user.email)}</strong>
                <span>{user.email}</span>
              </div>
              <button className="ghost" onClick={logout} title="Cerrar sesion">
                <LogOut size={18} aria-hidden="true" />
                Cerrar sesion
              </button>
            </section>

            <section className="panel">
              <div className="panel-heading">
                <h2>Crear o unirse</h2>
              </div>
              <p className="view-desc">
                Crea una sala y comparte el codigo con tus amigos, o ingresa el codigo
                de una sala existente.
              </p>
              <form className="side-form" onSubmit={createRoom}>
                <label>
                  Nueva sala
                  <input name="name" placeholder="Amigos del mundial" required />
                </label>
                <button type="submit" title="Crear sala">
                  <Plus size={18} aria-hidden="true" />
                  Crear sala
                </button>
              </form>
              <form className="side-form" onSubmit={joinRoom}>
                <label>
                  Codigo de invitacion
                  <input name="inviteCode" placeholder="MUND26" required />
                </label>
                <button type="submit" title="Unirse a sala">
                  <Users size={18} aria-hidden="true" />
                  Unirse
                </button>
              </form>
            </section>

            <section className="panel">
              <div className="panel-heading">
                <h2>Mis salas</h2>
                <span>{rooms.length}</span>
              </div>
              <nav className="room-list">
                {rooms.map((room) => (
                  <div key={room.id} className={`room-list-item ${room.id === selectedRoomId ? "active" : ""}`}>
                    <button
                      className="room-select-btn"
                      onClick={() => setSelectedRoomId(room.id)}
                    >
                      <span>{room.name}</span>
                      <small>{room._count?.members ?? 1} usuarios</small>
                    </button>
                    {room.name !== "Mis predicciones" && (
                      <button
                        className="room-leave-btn"
                        onClick={() => leaveRoom(room.id, room.name)}
                        title="Salir de la sala"
                      >
                        <LogOut size={13} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                ))}
              </nav>
            </section>
          </div>
        )}
      </section>

      {message && <div className="toast">{message}</div>}
    </main>
  );
}
