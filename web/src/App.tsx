import { GoogleLogin } from "@react-oauth/google";
import {
  CalendarDays,
  ChartNoAxesColumnIncreasing,
  Crown,
  KeyRound,
  ListChecks,
  LockKeyhole,
  LogOut,
  MapPin,
  Medal,
  Moon,
  Plus,
  RefreshCw,
  Send,
  ShieldCheck,
  Sun,
  Target,
  Trophy,
  Users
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

type MatchPlayerStat = {
  provider: string;
  externalPlayerId?: string | null;
  teamName: string;
  playerName: string;
  photoUrl?: string | null;
  position?: string | null;
  number?: number | null;
  grid?: string | null;
  isStarter: boolean;
  minutes?: number | null;
  rating?: number | null;
  goals: number;
  assists: number;
  shotsTotal?: number | null;
  shotsOn?: number | null;
  passesTotal?: number | null;
  passesKey?: number | null;
  passesAccuracy?: number | null;
  tacklesTotal?: number | null;
  duelsTotal?: number | null;
  duelsWon?: number | null;
  dribblesAttempts?: number | null;
  dribblesSuccess?: number | null;
  foulsDrawn?: number | null;
  foulsCommitted?: number | null;
  cardsYellow: number;
  cardsRed: number;
  syncedAt: string;
};

type MatchPlayerStatsResponse = {
  provider: string;
  source: "cache" | "api-football" | "unconfigured" | "unlinked";
  message?: string;
  players: MatchPlayerStat[];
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
  CHN: "cn", CIV: "ci", COD: "cd", COL: "co", CRC: "cr",
  CRO: "hr", CUW: "cw", CZE: "cz", DEN: "dk", ECU: "ec",
  EGY: "eg", ENG: "gb-eng", ESP: "es", FRA: "fr", GER: "de",
  GHA: "gh", HAI: "ht", HON: "hn", HUN: "hu", IDN: "id",
  IRA: "ir", IRQ: "iq", JPN: "jp", JOR: "jo", KOR: "kr",
  KSA: "sa", MAR: "ma", MEX: "mx", MLI: "ml", NED: "nl",
  NGA: "ng", NZL: "nz", PAN: "pa", PAR: "py", PER: "pe",
  POL: "pl", POR: "pt", QAT: "qa", ROM: "ro", RSA: "za",
  SCO: "gb-sct", SEN: "sn", SLO: "si", SRB: "rs", SUI: "ch",
  TUN: "tn", TUR: "tr", UAE: "ae", UKR: "ua", URU: "uy",
  USA: "us", VEN: "ve", WAL: "gb-wls", SLK: "sk", SVK: "sk",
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
  const [selectedMatchId, setSelectedMatchId] = useState<string>("");
  const [playerStats, setPlayerStats] = useState<MatchPlayerStatsResponse | null>(null);
  const [aiInsights, setAiInsights] = useState<AiInsights | null>(null);
  const [activeTab, setActiveTab] = useState<"calendar" | "ai">("calendar");
  const [message, setMessage] = useState("");

  const [selectedAiMatchId, setSelectedAiMatchId] = useState<string>("");
  const [playerViewMode, setPlayerViewMode] = useState<"match" | "country">("country");
  const [selectedCountry, setSelectedCountry] = useState<string>("");
  const [countrySquad, setCountrySquad] = useState<any[]>([]);
  const [selectedPlayer, setSelectedPlayer] = useState<any | null>(null);
  const [syncing, setSyncing] = useState(false);

  const selectedPredictionMap = useMemo(
    () => new Map(overview?.predictions.map((item) => [item.matchId, item])),
    [overview]
  );
  const visibleMatches = overview?.matches ?? allMatches;
  const predictedCount = overview?.predictions.length ?? 0;
  const matchCount = visibleMatches.length;
  const roomMembers = overview?.room._count?.members ?? 0;
  const leader = overview?.leaderboard[0];
  const nextMatch =
    visibleMatches.find((match) => match.status === "SCHEDULED") ?? visibleMatches[0];
  const selectedMatch =
    visibleMatches.find((match) => match.id === selectedMatchId) ?? visibleMatches[0];
  const isPublicLoginRoute = path === "/login";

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
      setPlayerStats(null);
      setSelectedRoomId("");
      setSelectedMatchId("");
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
    if (!selectedMatchId && data.length > 0) {
      setSelectedMatchId(data[0].id);
    }
  };

  const loadPlayerStats = async (matchId: string) => {
    if (!token || !matchId) return;
    const data = await request<MatchPlayerStatsResponse>(
      `/matches/${matchId}/player-stats`,
      {},
      token
    );
    setPlayerStats(data);
  };



  useEffect(() => {
    loadRooms().catch((error) => handleRequestError(error));
    loadMatches().catch((error) => handleRequestError(error));
  }, [token]);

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
    if (selectedRoomId) {
      loadOverview(selectedRoomId).catch((error) => handleRequestError(error));
      loadAiInsights(selectedRoomId).catch((error) => handleRequestError(error));
    }
  }, [selectedRoomId, token, handleRequestError]);

  useEffect(() => {
    if (selectedMatch?.id && selectedMatch.id !== selectedMatchId) {
      setSelectedMatchId(selectedMatch.id);
    }
  }, [selectedMatch?.id, selectedMatchId]);

  useEffect(() => {
    if (selectedMatchId) {
      loadPlayerStats(selectedMatchId).catch((error) => handleRequestError(error));
    }
  }, [selectedMatchId, token, handleRequestError]);



  useEffect(() => {
    if (token && playerViewMode === "country" && selectedCountry) {
      setCountrySquad([]);
      request<{ players: any[] }>(`/countries/${encodeURIComponent(selectedCountry)}/squad`, {}, token)
        .then((data) => setCountrySquad(data.players))
        .catch((error) => handleRequestError(error));
    }
  }, [playerViewMode, selectedCountry, token, handleRequestError]);

  const countriesList = useMemo(() => {
    return Array.from(new Set(visibleMatches.flatMap((m) => [m.homeTeam, m.awayTeam]).filter(Boolean))).sort() as string[];
  }, [visibleMatches]);

  // Auto-select first country when switching to "Por País"
  useEffect(() => {
    if (playerViewMode === "country" && !selectedCountry && countriesList.length > 0) {
      setSelectedCountry(countriesList[0]);
    }
  }, [playerViewMode, countriesList, selectedCountry]);

  const playersByPosition = useMemo(() => {
    const groups: Record<string, any[]> = {
      Arqueros: [],
      Defensas: [],
      Mediocampistas: [],
      Delanteros: []
    };
    for (const p of countrySquad) {
      const pos = p.position;
      if (pos === "Arquero") groups.Arqueros.push(p);
      else if (pos === "Defensa") groups.Defensas.push(p);
      else if (pos === "Mediocampista") groups.Mediocampistas.push(p);
      else if (pos === "Delantero") groups.Delanteros.push(p);
      else groups.Mediocampistas.push(p);
    }
    return groups;
  }, [countrySquad]);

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
      <main className="auth-shell">
        <div className="auth-atmosphere" aria-hidden="true" />
        <section className="auth-card">
          <div className="brand-mark">
            <img src={appLogo} alt="" />
            <span>Mundial Predictor 2026</span>
          </div>
          <button className="theme-button auth-theme" onClick={toggleTheme} type="button">
            {theme === "dark" ? <Sun size={18} aria-hidden="true" /> : <Moon size={18} aria-hidden="true" />}
            {theme === "dark" ? "Claro" : "Oscuro"}
          </button>
          <div className="auth-grid google-auth-grid single-auth-grid">
            <section className="google-panel">
              <span className="route-pill">
                <KeyRound size={16} aria-hidden="true" />
                Inicio de sesion
              </span>
              <h1>Entra con tu cuenta de Google</h1>
              <p className="auth-kicker">
                La plataforma solo usa tu nombre y correo verificado para identificar tus pronosticos.
              </p>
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
            </section>
          </div>
        </section>
        {message && <div className="toast">{message}</div>}
      </main>
    );
  }



  return (
    <main className="app-shell">
      <aside className="sidebar">
        <div className="brand-mark">
          <img src={appLogo} alt="" />
          <span>Mundial Predictor 2026</span>
        </div>
        <div className="user-chip">
          <div className="user-initial" aria-hidden="true">
            {displayName(user.name, user.email).charAt(0).toUpperCase()}
          </div>
          <strong>{displayName(user.name, user.email)}</strong>
          <span>{user.email}</span>
        </div>
        <form className="side-form" onSubmit={createRoom}>
          <label>
            Nueva sala
            <input name="name" placeholder="Amigos del mundial" required />
          </label>
          <button type="submit" title="Crear sala">
            <Plus size={18} aria-hidden="true" />
            Crear
          </button>
        </form>
        <form className="side-form" onSubmit={joinRoom}>
          <label>
            Codigo
            <input name="inviteCode" placeholder="MUND26" required />
          </label>
          <button type="submit" title="Unirse a sala">
            <Users size={18} aria-hidden="true" />
            Unirse
          </button>
        </form>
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
        <button className="ghost" onClick={logout} title="Cerrar sesion">
          <LogOut size={18} aria-hidden="true" />
          Salir
        </button>
      </aside>

      <section className="content">
        <header className="topbar">
          <div>
            <p>Plataforma institucional / Mundial 2026</p>
            <h1>{overview?.room.name ?? "Fixture del Mundial"}</h1>
            {overview ? (
              <code>Codigo de sala: {overview.room.inviteCode}</code>
            ) : (
              <code>Partidos visibles para todos</code>
            )}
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
        </header>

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
            <small>Proximo partido</small>
            <strong>
              {nextMatch ? `${nextMatch.homeTeam} vs ${nextMatch.awayTeam}` : "Sin partidos"}
            </strong>
            <span>
              {nextMatch
                ? new Date(nextMatch.startsAt).toLocaleString()
                : "Pendiente de calendario"}
            </span>
          </div>
        </section>

        <nav className="tournament-tabs" aria-label="Navegacion del tablero">
          <button
            className={`tab-link ${activeTab === "calendar" ? "active" : ""}`}
            onClick={() => setActiveTab("calendar")}
            type="button"
          >
            Calendario
          </button>
          <button
            className={`tab-link ${activeTab === "ai" ? "active" : ""}`}
            onClick={() => setActiveTab("ai")}
            type="button"
          >
            Análisis IA
          </button>
          <a href="#ranking">Ranking</a>
          <a href="#footballers">Futbolistas</a>
          <a href="#predictions">Mis adivinaciones</a>
        </nav>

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

        <div className="dashboard-grid">
          {activeTab === "calendar" ? (
            <section className="panel matches-panel" id="matches">
              <div className="panel-heading">
                <h2>Partidos</h2>
                <span>{predictedCount}/{matchCount}</span>
              </div>
              <div className="match-list">
                {visibleMatches.map((match) => {
                  const prediction = selectedPredictionMap.get(match.id);
                  const homeFlag = flagUrlForMatchTeam(match.homeTeam, match.homeTeamCode);
                  const awayFlag = flagUrlForMatchTeam(match.awayTeam, match.awayTeamCode);
                  const matchLabel = [
                    match.matchNumber ? `#${match.matchNumber}` : undefined,
                    match.stage ? STAGE_LABEL[match.stage] : "Partido",
                    match.groupName
                  ].filter(Boolean).join(" / ");
                  return (
                    <article className={`match-card ${prediction ? "predicted-match" : ""}`} key={match.id}>
                      <div className="match-meta">
                        <span>{matchLabel}</span>
                        <strong>
                          {match.status === "FINISHED"
                            ? `${match.homeScore} - ${match.awayScore}`
                            : "Programado"}
                        </strong>
                      </div>
                      <div className="teams">
                        <span>
                          {homeFlag && (
                            <img src={homeFlag} alt={`Bandera de ${match.homeTeam}`} />
                          )}
                          {match.homeTeam}
                        </span>
                        <em>vs</em>
                        <span>
                          {awayFlag && (
                            <img src={awayFlag} alt={`Bandera de ${match.awayTeam}`} />
                          )}
                          {match.awayTeam}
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
                          aria-label={`Goles de ${match.homeTeam}`}
                          required
                        />
                        <span>-</span>
                        <input
                          name="awayScore"
                          type="number"
                          min="0"
                          max="30"
                          defaultValue={prediction?.awayScore ?? 0}
                          aria-label={`Goles de ${match.awayTeam}`}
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
                {!overview && visibleMatches.length > 0 && (
                  <p className="empty">Unete a una sala para guardar adivinaciones y competir.</p>
                )}
              </div>
            </section>
          ) : (
            <section className="panel ai-panel" id="ai-insights">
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
                          {match.homeTeam} vs {match.awayTeam}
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
                            <strong>{activeAiMatch.homeTeam}</strong>
                          </div>
                          <div className="ai-vs">VS</div>
                          <div className="ai-team">
                            {flagUrlForMatchTeam(activeAiMatch.awayTeam, activeAiMatch.awayTeamCode) && (
                              <img src={flagUrlForMatchTeam(activeAiMatch.awayTeam, activeAiMatch.awayTeamCode)} alt="" />
                            )}
                            <strong>{activeAiMatch.awayTeam}</strong>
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

          <section className="panel leaderboard-panel" id="ranking">
            <div className="panel-heading">
              <h2>Participantes y puntaje</h2>
              <span>{overview?.leaderboard.length ?? 0}</span>
            </div>
            <div className="leaderboard">
              {overview?.leaderboard.map((row, index) => {
                const rank = row.position ?? index + 1;
                return (
                  <div className={`leaderboard-row podium-${rank <= 3 ? rank : "rest"}`} key={row.email}>
                    <strong>
                      {rank <= 3 ? <Medal size={16} aria-hidden="true" /> : rank}
                    </strong>
                    <span>
                      <b>{displayName(row.name, row.email)}</b>
                      <small>{row.email}</small>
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

            <div className="panel-heading secondary-heading" id="footballers">
              <h2>Futbolistas {playerViewMode === "match" ? "del partido" : "por país"}</h2>
              <div className="view-mode-toggle" style={{ display: "flex", gap: "0.5rem" }}>
                <button
                  className={playerViewMode === "match" ? "active toggle-btn" : "toggle-btn"}
                  onClick={() => setPlayerViewMode("match")}
                  type="button"
                >
                  Por Partido
                </button>
                <button
                  className={playerViewMode === "country" ? "active toggle-btn" : "toggle-btn"}
                  onClick={() => setPlayerViewMode("country")}
                  type="button"
                >
                  Por País
                </button>
              </div>
            </div>

            {playerViewMode === "match" ? (
              <>
                <div className="match-selector" aria-label="Seleccionar partido para estadisticas">
                  {visibleMatches.map((match) => (
                    <button
                      className={match.id === selectedMatchId ? "active" : ""}
                      key={`stat-${match.id}`}
                      onClick={() => setSelectedMatchId(match.id)}
                      type="button"
                    >
                      {match.homeTeam} vs {match.awayTeam}
                    </button>
                  ))}
                </div>
                <div className="player-stats">
                  {playerStats?.message && (
                    <p className="data-note">{playerStats.message}</p>
                  )}
                  {playerStats?.players.map((player) => (
                    <article
                      className="player-stat player-stat-card"
                      key={`${player.teamName}-${player.externalPlayerId ?? player.playerName}`}
                    >
                      <div className="player-avatar-container">
                        <img
                          src={player.photoUrl || `https://api.dicebear.com/9.x/micah/svg?seed=${encodeURIComponent(player.playerName)}`}
                          alt={player.playerName}
                          className="player-avatar-img"
                        />
                        {player.number && <span className="player-avatar-number">#{player.number}</span>}
                      </div>
                      <div className="player-info-container">
                        <div className="player-info-header">
                          <strong>{player.playerName}</strong>
                          <small>
                            {player.teamName}
                            {player.position ? ` / ${player.position}` : ""}
                            {player.grid ? ` / ${player.grid}` : ""}
                          </small>
                        </div>
                        <dl className="player-stats-grid">
                          <div>
                            <dt>Min</dt>
                            <dd>{player.minutes ?? "-"}</dd>
                          </div>
                          <div>
                            <dt>Goles</dt>
                            <dd>{player.goals}</dd>
                          </div>
                          <div>
                            <dt>Asist.</dt>
                            <dd>{player.assists}</dd>
                          </div>
                          <div>
                            <dt>Rating</dt>
                            <dd className="rating-value">{player.rating ?? "-"}</dd>
                          </div>
                        </dl>
                        <small className="player-detail-notes">
                          {player.isStarter ? "⚽ Titular" : "🏃 Suplente"} / Pases{" "}
                          {player.passesTotal ?? "-"} / Tiros {player.shotsTotal ?? "-"} /
                          Duelos ganados {player.duelsWon ?? "-"}
                        </small>
                      </div>
                    </article>
                  ))}
                  {playerStats && playerStats.players.length === 0 && !playerStats.message && (
                    <p className="empty">Aun no hay estadisticas reales para este partido.</p>
                  )}
                  {!playerStats && (
                    <p className="empty">Selecciona un partido para consultar futbolistas.</p>
                  )}
                </div>
              </>
            ) : (
              <>
                <div className="match-selector" aria-label="Seleccionar país">
                  {countriesList.map((country) => (
                    <button
                      className={country === selectedCountry ? "active" : ""}
                      key={`country-${country}`}
                      onClick={() => { setSelectedCountry(country); setSelectedPlayer(null); }}
                      type="button"
                    >
                      {country}
                    </button>
                  ))}
                </div>

                {countrySquad.length === 0 ? (
                  <p className="empty">No se encontraron futbolistas para este país.</p>
                ) : (
                  <div className="formation-layout">
                    <div className="formation-pitch" aria-label="Cancha de formación">
                      <div className="pitch-center-circle" aria-hidden="true" />
                      <div className="pitch-halfway-line" aria-hidden="true" />
                      {[
                        { label: "Delanteros", players: playersByPosition.Delanteros },
                        { label: "Mediocampistas", players: playersByPosition.Mediocampistas },
                        { label: "Defensas", players: playersByPosition.Defensas },
                        { label: "Arqueros", players: playersByPosition.Arqueros }
                      ].map(({ label, players }) => players.length > 0 && (
                        <div className="pitch-row" key={label}>
                          {players.map((player: any) => (
                            <button
                              key={`${player.playerName}-${player.number}`}
                              className={`player-dot${selectedPlayer?.playerName === player.playerName ? " selected" : ""}`}
                              onClick={() => setSelectedPlayer(selectedPlayer?.playerName === player.playerName ? null : player)}
                              title={player.playerName}
                            >
                              <div className="player-dot-photo">
                                <img
                                  src={player.photoUrl || `https://api.dicebear.com/9.x/micah/svg?seed=${encodeURIComponent(player.playerName)}`}
                                  alt={player.playerName}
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
                            {selectedPlayer.position}
                            {selectedPlayer.number ? ` · #${selectedPlayer.number}` : ""}
                          </p>
                          <dl className="player-bio-stats">
                            <div><dt>Goles</dt><dd>{selectedPlayer.goals ?? "-"}</dd></div>
                            <div><dt>Asist.</dt><dd>{selectedPlayer.assists ?? "-"}</dd></div>
                            <div><dt>Rating</dt><dd>{selectedPlayer.rating ?? "-"}</dd></div>
                            <div><dt>Min.</dt><dd>{selectedPlayer.minutes ?? "-"}</dd></div>
                          </dl>
                          {selectedPlayer.bio && (
                            <p className="player-bio-text">{selectedPlayer.bio}</p>
                          )}
                        </div>
                      </aside>
                    )}
                  </div>
                )}
              </>
            )}

            <div className="panel-heading secondary-heading" id="predictions">
              <h2>Tus adivinaciones</h2>
              <ListChecks size={18} aria-hidden="true" />
            </div>
            <div className="my-predictions">
              {overview?.myPredictions.map((prediction) => (
                <article className="prediction-row" key={prediction.id}>
                  <div>
                    <strong>
                      {prediction.homeTeam} vs {prediction.awayTeam}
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
        </div>
      </section>

      {message && <div className="toast">{message}</div>}
    </main>
  );
}
