import http from "k6/http";
import { check, sleep } from "k6";

export const options = {
  stages: [
    { duration: "30s", target: 20 },
    { duration: "1m", target: 60 },
    { duration: "30s", target: 0 }
  ],
  thresholds: {
    http_req_failed: ["rate<0.05"],
    http_req_duration: ["p(95)<700"]
  }
};

const baseUrl = __ENV.BASE_URL || "http://localhost:8080";

export default function () {
  const suffix = `${__VU}-${Date.now()}`;
  const email = `stress-${suffix}@example.com`;

  const login = http.post(
    `${baseUrl}/api/auth/dev-google`,
    JSON.stringify({
      name: `Stress ${__VU}`,
      email,
      avatarUrl: `https://api.dicebear.com/9.x/initials/svg?seed=Stress-${__VU}`
    }),
    { headers: { "Content-Type": "application/json" } }
  );
  check(login, { "login local ok": (res) => res.status === 200 });

  const token = login.json("token");
  const headers = {
    "Content-Type": "application/json",
    Authorization: `Bearer ${token}`
  };

  const room = http.post(
    `${baseUrl}/api/rooms`,
    JSON.stringify({ name: `Sala carga ${suffix}` }),
    { headers }
  );
  check(room, { "sala creada": (res) => res.status === 201 });

  const roomId = room.json("id");
  const overview = http.get(`${baseUrl}/api/rooms/${roomId}/overview`, {
    headers
  });
  check(overview, { "overview ok": (res) => res.status === 200 });

  const matches = overview.json("matches") || [];
  if (matches.length > 0) {
    const matchId = matches[0].id;
    const prediction = http.post(
      `${baseUrl}/api/rooms/${roomId}/matches/${matchId}/predictions`,
      JSON.stringify({ homeScore: 2, awayScore: 1 }),
      { headers }
    );
    check(prediction, { "prediccion guardada": (res) => res.status === 200 });
  }

  sleep(1);
}
