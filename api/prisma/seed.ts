import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  const admin = await prisma.user.upsert({
    where: { email: "demo@mundial.local" },
    update: {
      googleId: "local-demo-google",
      avatarUrl: "https://api.dicebear.com/9.x/initials/svg?seed=Demo"
    },
    create: {
      name: "Usuario Demo",
      email: "demo@mundial.local",
      googleId: "local-demo-google",
      avatarUrl: "https://api.dicebear.com/9.x/initials/svg?seed=Demo"
    }
  });

  const fixtures = [
    {
      matchNumber: 1,
      groupName: "A",
      homeTeam: "Mexico",
      awayTeam: "Sudafrica",
      homeTeamCode: "MEX",
      awayTeamCode: "RSA",
      startsAt: "2026-06-11T19:00:00.000Z",
      venue: "Estadio Azteca",
      city: "Ciudad de Mexico",
      country: "MEX"
    },
    {
      matchNumber: 2,
      groupName: "A",
      homeTeam: "Corea del Sur",
      awayTeam: "Republica Checa",
      homeTeamCode: "KOR",
      awayTeamCode: "CZE",
      startsAt: "2026-06-12T02:00:00.000Z",
      venue: "Estadio Akron",
      city: "Guadalajara",
      country: "MEX"
    },
    {
      matchNumber: 13,
      groupName: "C",
      homeTeam: "Brasil",
      awayTeam: "Marruecos",
      homeTeamCode: "BRA",
      awayTeamCode: "MAR",
      startsAt: "2026-06-13T19:00:00.000Z",
      venue: "MetLife Stadium",
      city: "East Rutherford",
      country: "USA"
    },
    {
      matchNumber: 19,
      groupName: "D",
      homeTeam: "Estados Unidos",
      awayTeam: "Paraguay",
      homeTeamCode: "USA",
      awayTeamCode: "PAR",
      startsAt: "2026-06-13T01:00:00.000Z",
      venue: "SoFi Stadium",
      city: "Inglewood",
      country: "USA"
    },
    {
      matchNumber: 55,
      groupName: "J",
      homeTeam: "Argentina",
      awayTeam: "Argelia",
      homeTeamCode: "ARG",
      awayTeamCode: "ALG",
      startsAt: "2026-06-17T01:00:00.000Z",
      venue: "Arrowhead Stadium",
      city: "Kansas City",
      country: "USA"
    },
    {
      matchNumber: 61,
      groupName: "K",
      homeTeam: "Portugal",
      awayTeam: "RD Congo",
      homeTeamCode: "POR",
      awayTeamCode: "COD",
      startsAt: "2026-06-17T17:00:00.000Z",
      venue: "NRG Stadium",
      city: "Houston",
      country: "USA"
    }
  ];

  for (const [index, fixture] of fixtures.entries()) {
    await prisma.match.upsert({
      where: { id: `seed-match-${index + 1}` },
      update: {
        matchNumber: fixture.matchNumber,
        stage: "GROUP",
        groupName: fixture.groupName,
        homeTeam: fixture.homeTeam,
        awayTeam: fixture.awayTeam,
        homeTeamCode: fixture.homeTeamCode,
        awayTeamCode: fixture.awayTeamCode,
        startsAt: new Date(fixture.startsAt),
        venue: fixture.venue,
        city: fixture.city,
        country: fixture.country
      },
      create: {
        id: `seed-match-${index + 1}`,
        matchNumber: fixture.matchNumber,
        stage: "GROUP",
        groupName: fixture.groupName,
        homeTeam: fixture.homeTeam,
        awayTeam: fixture.awayTeam,
        homeTeamCode: fixture.homeTeamCode,
        awayTeamCode: fixture.awayTeamCode,
        startsAt: new Date(fixture.startsAt),
        venue: fixture.venue,
        city: fixture.city,
        country: fixture.country
      }
    });
  }

  const room = await prisma.room.upsert({
    where: { inviteCode: "MUND26" },
    update: {},
    create: {
      name: "Sala Demo Mundial",
      inviteCode: "MUND26",
      createdById: admin.id
    }
  });

  await prisma.roomMember.upsert({
    where: { userId_roomId: { userId: admin.id, roomId: room.id } },
    update: {},
    create: { userId: admin.id, roomId: room.id }
  });
}

main()
  .then(async () => prisma.$disconnect())
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
