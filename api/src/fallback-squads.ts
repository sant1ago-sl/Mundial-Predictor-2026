type SquadPlayer = {
  playerName: string;
  position: "Arquero" | "Defensa" | "Mediocampista" | "Delantero";
  number: number;
  isStarter: boolean;
  minutes: number;
  goals: number;
  assists: number;
  rating: number;
};

export const FALLBACK_SQUADS: Record<string, SquadPlayer[]> = {
  argentina: [
    { playerName: "Emiliano Martínez", position: "Arquero", number: 23, isStarter: true, minutes: 900, goals: 0, assists: 0, rating: 7.8 },
    { playerName: "Cristian Romero", position: "Defensa", number: 13, isStarter: true, minutes: 810, goals: 1, assists: 0, rating: 7.4 },
    { playerName: "Nicolás Otamendi", position: "Defensa", number: 19, isStarter: true, minutes: 780, goals: 0, assists: 0, rating: 7.1 },
    { playerName: "Nahuel Molina", position: "Defensa", number: 26, isStarter: true, minutes: 720, goals: 1, assists: 1, rating: 7.0 },
    { playerName: "Rodrigo De Paul", position: "Mediocampista", number: 7, isStarter: true, minutes: 850, goals: 1, assists: 2, rating: 7.5 },
    { playerName: "Alexis Mac Allister", position: "Mediocampista", number: 20, isStarter: true, minutes: 790, goals: 2, assists: 3, rating: 7.6 },
    { playerName: "Enzo Fernández", position: "Mediocampista", number: 24, isStarter: true, minutes: 810, goals: 1, assists: 1, rating: 7.3 },
    { playerName: "Leandro Paredes", position: "Mediocampista", number: 5, isStarter: false, minutes: 340, goals: 0, assists: 1, rating: 7.0 },
    { playerName: "Lionel Messi", position: "Delantero", number: 10, isStarter: true, minutes: 900, goals: 7, assists: 4, rating: 8.5 },
    { playerName: "Julián Álvarez", position: "Delantero", number: 9, isStarter: true, minutes: 750, goals: 4, assists: 2, rating: 7.7 },
    { playerName: "Lautaro Martínez", position: "Delantero", number: 22, isStarter: false, minutes: 420, goals: 3, assists: 1, rating: 7.5 }
  ],
  brasil: [
    { playerName: "Alisson Becker", position: "Arquero", number: 1, isStarter: true, minutes: 720, goals: 0, assists: 0, rating: 7.5 },
    { playerName: "Marquinhos", position: "Defensa", number: 4, isStarter: true, minutes: 810, goals: 1, assists: 0, rating: 7.3 },
    { playerName: "Gabriel Magalhães", position: "Defensa", number: 14, isStarter: true, minutes: 720, goals: 0, assists: 0, rating: 7.2 },
    { playerName: "Danilo Luiz", position: "Defensa", number: 2, isStarter: true, minutes: 630, goals: 0, assists: 1, rating: 6.9 },
    { playerName: "Bruno Guimarães", position: "Mediocampista", number: 5, isStarter: true, minutes: 790, goals: 1, assists: 2, rating: 7.4 },
    { playerName: "Lucas Paquetá", position: "Mediocampista", number: 8, isStarter: true, minutes: 710, goals: 2, assists: 2, rating: 7.3 },
    { playerName: "Casemiro", position: "Mediocampista", number: 17, isStarter: false, minutes: 540, goals: 1, assists: 0, rating: 7.0 },
    { playerName: "Vinícius Júnior", position: "Delantero", number: 7, isStarter: true, minutes: 780, goals: 5, assists: 3, rating: 8.1 },
    { playerName: "Rodrygo Goes", position: "Delantero", number: 10, isStarter: true, minutes: 820, goals: 4, assists: 2, rating: 7.8 },
    { playerName: "Raphinha", position: "Delantero", number: 11, isStarter: true, minutes: 680, goals: 3, assists: 2, rating: 7.6 }
  ],
  mexico: [
    { playerName: "Luis Malagón", position: "Arquero", number: 1, isStarter: true, minutes: 540, goals: 0, assists: 0, rating: 7.1 },
    { playerName: "Guillermo Ochoa", position: "Arquero", number: 13, isStarter: false, minutes: 360, goals: 0, assists: 0, rating: 6.8 },
    { playerName: "César Montes", position: "Defensa", number: 3, isStarter: true, minutes: 720, goals: 1, assists: 0, rating: 7.0 },
    { playerName: "Johan Vásquez", position: "Defensa", number: 5, isStarter: true, minutes: 720, goals: 0, assists: 0, rating: 6.9 },
    { playerName: "Jorge Sánchez", position: "Defensa", number: 19, isStarter: true, minutes: 630, goals: 0, assists: 1, rating: 6.7 },
    { playerName: "Edson Álvarez", position: "Mediocampista", number: 4, isStarter: true, minutes: 810, goals: 2, assists: 1, rating: 7.4 },
    { playerName: "Luis Chávez", position: "Mediocampista", number: 14, isStarter: true, minutes: 780, goals: 1, assists: 2, rating: 7.2 },
    { playerName: "Érick Sánchez", position: "Mediocampista", number: 6, isStarter: false, minutes: 450, goals: 0, assists: 1, rating: 6.8 },
    { playerName: "Santiago Giménez", position: "Delantero", number: 11, isStarter: true, minutes: 710, goals: 4, assists: 1, rating: 7.3 },
    { playerName: "Uriel Antuna", position: "Delantero", number: 15, isStarter: true, minutes: 640, goals: 2, assists: 3, rating: 7.0 },
    { playerName: "Hirving Lozano", position: "Delantero", number: 22, isStarter: false, minutes: 490, goals: 1, assists: 2, rating: 7.1 }
  ],
  usa: [
    { playerName: "Matt Turner", position: "Arquero", number: 1, isStarter: true, minutes: 720, goals: 0, assists: 0, rating: 7.0 },
    { playerName: "Antonee Robinson", position: "Defensa", number: 5, isStarter: true, minutes: 810, goals: 1, assists: 2, rating: 7.2 },
    { playerName: "Tim Ream", position: "Defensa", number: 13, isStarter: true, minutes: 720, goals: 0, assists: 0, rating: 6.9 },
    { playerName: "Chris Richards", position: "Defensa", number: 4, isStarter: true, minutes: 630, goals: 0, assists: 0, rating: 6.8 },
    { playerName: "Weston McKennie", position: "Mediocampista", number: 8, isStarter: true, minutes: 810, goals: 2, assists: 3, rating: 7.3 },
    { playerName: "Tyler Adams", position: "Mediocampista", number: 4, isStarter: true, minutes: 540, goals: 1, assists: 0, rating: 7.1 },
    { playerName: "Yunus Musah", position: "Mediocampista", number: 6, isStarter: false, minutes: 480, goals: 0, assists: 1, rating: 6.9 },
    { playerName: "Christian Pulisic", position: "Delantero", number: 10, isStarter: true, minutes: 900, goals: 6, assists: 4, rating: 7.8 },
    { playerName: "Folarin Balogun", position: "Delantero", number: 20, isStarter: true, minutes: 680, goals: 3, assists: 1, rating: 7.2 },
    { playerName: "Timothy Weah", position: "Delantero", number: 21, isStarter: true, minutes: 710, goals: 2, assists: 2, rating: 7.0 }
  ],
  portugal: [
    { playerName: "Diogo Costa", position: "Arquero", number: 22, isStarter: true, minutes: 810, goals: 0, assists: 0, rating: 7.4 },
    { playerName: "Rúben Dias", position: "Defensa", number: 4, isStarter: true, minutes: 900, goals: 1, assists: 0, rating: 7.5 },
    { playerName: "João Cancelo", position: "Defensa", number: 20, isStarter: true, minutes: 810, goals: 2, assists: 2, rating: 7.4 },
    { playerName: "Nuno Mendes", position: "Defensa", number: 19, isStarter: true, minutes: 720, goals: 0, assists: 1, rating: 7.2 },
    { playerName: "Bruno Fernandes", position: "Mediocampista", number: 8, isStarter: true, minutes: 900, goals: 5, assists: 7, rating: 8.2 },
    { playerName: "Bernardo Silva", position: "Mediocampista", number: 10, isStarter: true, minutes: 880, goals: 3, assists: 4, rating: 7.9 },
    { playerName: "Vitinha", position: "Mediocampista", number: 23, isStarter: true, minutes: 640, goals: 1, assists: 2, rating: 7.6 },
    { playerName: "Cristiano Ronaldo", position: "Delantero", number: 7, isStarter: true, minutes: 850, goals: 9, assists: 2, rating: 8.0 },
    { playerName: "Rafael Leão", position: "Delantero", number: 17, isStarter: true, minutes: 720, goals: 3, assists: 3, rating: 7.7 },
    { playerName: "João Félix", position: "Delantero", number: 11, isStarter: false, minutes: 380, goals: 2, assists: 1, rating: 7.1 }
  ],
  marruecos: [
    { playerName: "Yassine Bounou", position: "Arquero", number: 1, isStarter: true, minutes: 810, goals: 0, assists: 0, rating: 7.6 },
    { playerName: "Achraf Hakimi", position: "Defensa", number: 2, isStarter: true, minutes: 900, goals: 1, assists: 3, rating: 7.8 },
    { playerName: "Nayef Aguerd", position: "Defensa", number: 5, isStarter: true, minutes: 810, goals: 0, assists: 0, rating: 7.2 },
    { playerName: "Romain Saïss", position: "Defensa", number: 6, isStarter: true, minutes: 720, goals: 1, assists: 0, rating: 7.1 },
    { playerName: "Noussair Mazraoui", position: "Defensa", number: 3, isStarter: true, minutes: 640, goals: 0, assists: 1, rating: 7.0 },
    { playerName: "Sofyan Amrabat", position: "Mediocampista", number: 4, isStarter: true, minutes: 880, goals: 0, assists: 1, rating: 7.5 },
    { playerName: "Azzedine Ounahi", position: "Mediocampista", number: 8, isStarter: true, minutes: 790, goals: 1, assists: 2, rating: 7.4 },
    { playerName: "Bilal El Khannouss", position: "Mediocampista", number: 10, isStarter: false, minutes: 320, goals: 0, assists: 1, rating: 6.9 },
    { playerName: "Hakim Ziyech", position: "Delantero", number: 7, isStarter: true, minutes: 710, goals: 2, assists: 3, rating: 7.5 },
    { playerName: "Youssef En-Nesyri", position: "Delantero", number: 19, isStarter: true, minutes: 780, goals: 4, assists: 0, rating: 7.3 },
    { playerName: "Amine Adli", position: "Delantero", number: 21, isStarter: false, minutes: 290, goals: 1, assists: 1, rating: 7.0 }
  ],
  paraguay: [
    { playerName: "Gatito Fernández", position: "Arquero", number: 1, isStarter: true, minutes: 540, goals: 0, assists: 0, rating: 7.0 },
    { playerName: "Gustavo Gómez", position: "Defensa", number: 15, isStarter: true, minutes: 810, goals: 1, assists: 0, rating: 7.1 },
    { playerName: "Júnior Alonso", position: "Defensa", number: 6, isStarter: true, minutes: 720, goals: 0, assists: 0, rating: 6.9 },
    { playerName: "Omar Alderete", position: "Defensa", number: 3, isStarter: true, minutes: 720, goals: 0, assists: 0, rating: 7.0 },
    { playerName: "Matías Espinoza", position: "Defensa", number: 4, isStarter: false, minutes: 360, goals: 0, assists: 1, rating: 6.7 },
    { playerName: "Andrés Cubas", position: "Mediocampista", number: 14, isStarter: true, minutes: 810, goals: 0, assists: 1, rating: 7.2 },
    { playerName: "Diego Gómez", position: "Mediocampista", number: 8, isStarter: true, minutes: 720, goals: 1, assists: 2, rating: 7.3 },
    { playerName: "Kaku Romero Gamarra", position: "Mediocampista", number: 10, isStarter: false, minutes: 410, goals: 1, assists: 1, rating: 6.9 },
    { playerName: "Miguel Almirón", position: "Delantero", number: 11, isStarter: true, minutes: 810, goals: 3, assists: 2, rating: 7.4 },
    { playerName: "Julio Enciso", position: "Delantero", number: 19, isStarter: true, minutes: 710, goals: 2, assists: 2, rating: 7.3 },
    { playerName: "Antonio Sanabria", position: "Delantero", number: 9, isStarter: false, minutes: 310, goals: 1, assists: 0, rating: 7.0 }
  ],
  sudafrica: [
    { playerName: "Ronwen Williams", position: "Arquero", number: 1, isStarter: true, minutes: 630, goals: 0, assists: 0, rating: 7.2 },
    { playerName: "Khuliso Mudau", position: "Defensa", number: 2, isStarter: true, minutes: 540, goals: 0, assists: 1, rating: 6.9 },
    { playerName: "Mothobi Mvala", position: "Defensa", number: 20, isStarter: true, minutes: 540, goals: 0, assists: 0, rating: 6.8 },
    { playerName: "Grant Kekana", position: "Defensa", number: 18, isStarter: true, minutes: 490, goals: 0, assists: 0, rating: 6.7 },
    { playerName: "Aubrey Modiba", position: "Defensa", number: 6, isStarter: false, minutes: 310, goals: 0, assists: 1, rating: 6.6 },
    { playerName: "Teboho Mokoena", position: "Mediocampista", number: 4, isStarter: true, minutes: 630, goals: 2, assists: 1, rating: 7.3 },
    { playerName: "Sphephelo Sithole", position: "Mediocampista", number: 13, isStarter: true, minutes: 540, goals: 0, assists: 1, rating: 6.8 },
    { playerName: "Themba Zwane", position: "Mediocampista", number: 11, isStarter: true, minutes: 580, goals: 1, assists: 2, rating: 7.1 },
    { playerName: "Percy Tau", position: "Delantero", number: 10, isStarter: true, minutes: 610, goals: 2, assists: 1, rating: 7.0 },
    { playerName: "Evidence Makgopa", position: "Delantero", number: 9, isStarter: true, minutes: 480, goals: 1, assists: 0, rating: 6.8 },
    { playerName: "Thapelo Morena", position: "Delantero", number: 13, isStarter: false, minutes: 280, goals: 1, assists: 1, rating: 6.7 }
  ],
  "corea del sur": [
    { playerName: "Jo Hyeon-woo", position: "Arquero", number: 21, isStarter: true, minutes: 540, goals: 0, assists: 0, rating: 7.0 },
    { playerName: "Kim Min-jae", position: "Defensa", number: 4, isStarter: true, minutes: 630, goals: 0, assists: 0, rating: 7.4 },
    { playerName: "Kim Young-gwon", position: "Defensa", number: 19, isStarter: true, minutes: 540, goals: 0, assists: 0, rating: 6.9 },
    { playerName: "Kim Jin-su", position: "Defensa", number: 3, isStarter: false, minutes: 310, goals: 0, assists: 1, rating: 6.7 },
    { playerName: "Seol Young-woo", position: "Defensa", number: 22, isStarter: true, minutes: 490, goals: 0, assists: 1, rating: 6.8 },
    { playerName: "Hwang In-beom", position: "Mediocampista", number: 6, isStarter: true, minutes: 610, goals: 1, assists: 2, rating: 7.2 },
    { playerName: "Park Yong-woo", position: "Mediocampista", number: 5, isStarter: true, minutes: 450, goals: 0, assists: 0, rating: 6.7 },
    { playerName: "Lee Jae-sung", position: "Mediocampista", number: 10, isStarter: true, minutes: 540, goals: 1, assists: 1, rating: 7.0 },
    { playerName: "Son Heung-min", position: "Delantero", number: 7, isStarter: true, minutes: 630, goals: 4, assists: 2, rating: 7.8 },
    { playerName: "Hwang Hee-chan", position: "Delantero", number: 11, isStarter: true, minutes: 510, goals: 2, assists: 1, rating: 7.1 },
    { playerName: "Lee Kang-in", position: "Delantero", number: 18, isStarter: true, minutes: 590, goals: 2, assists: 3, rating: 7.6 }
  ],
  "republica checa": [
    { playerName: "Jindřich Staněk", position: "Arquero", number: 1, isStarter: true, minutes: 450, goals: 0, assists: 0, rating: 6.9 },
    { playerName: "Tomáš Holeš", position: "Defensa", number: 3, isStarter: true, minutes: 540, goals: 0, assists: 0, rating: 6.8 },
    { playerName: "Robin Hranáč", position: "Defensa", number: 4, isStarter: true, minutes: 450, goals: 0, assists: 0, rating: 6.7 },
    { playerName: "Ladislav Krejčí", position: "Defensa", number: 18, isStarter: true, minutes: 540, goals: 1, assists: 0, rating: 7.0 },
    { playerName: "Vladimír Coufal", position: "Defensa", number: 5, isStarter: true, minutes: 510, goals: 0, assists: 2, rating: 7.1 },
    { playerName: "Tomáš Souček", position: "Mediocampista", number: 22, isStarter: true, minutes: 540, goals: 2, assists: 1, rating: 7.4 },
    { playerName: "Lukáš Provod", position: "Mediocampista", number: 14, isStarter: true, minutes: 480, goals: 1, assists: 1, rating: 7.0 },
    { playerName: "Antonín Barák", position: "Mediocampista", number: 7, isStarter: false, minutes: 210, goals: 0, assists: 1, rating: 6.6 },
    { playerName: "Patrik Schick", position: "Delantero", number: 10, isStarter: true, minutes: 420, goals: 3, assists: 0, rating: 7.2 },
    { playerName: "Jan Kuchta", position: "Delantero", number: 11, isStarter: true, minutes: 390, goals: 1, assists: 1, rating: 6.8 },
    { playerName: "Adam Hložek", position: "Delantero", number: 9, isStarter: false, minutes: 240, goals: 0, assists: 1, rating: 6.7 }
  ],
  argelia: [
    { playerName: "Anthony Mandrea", position: "Arquero", number: 1, isStarter: true, minutes: 450, goals: 0, assists: 0, rating: 6.9 },
    { playerName: "Aïssa Mandi", position: "Defensa", number: 2, isStarter: true, minutes: 540, goals: 0, assists: 0, rating: 6.8 },
    { playerName: "Ramy Bensebaini", position: "Defensa", number: 21, isStarter: true, minutes: 450, goals: 1, assists: 0, rating: 7.0 },
    { playerName: "Rayan Aït-Nouri", position: "Defensa", number: 3, isStarter: true, minutes: 540, goals: 0, assists: 1, rating: 7.1 },
    { playerName: "Youcef Atal", position: "Defensa", number: 20, isStarter: false, minutes: 270, goals: 0, assists: 0, rating: 6.6 },
    { playerName: "Ismaël Bennacer", position: "Mediocampista", number: 22, isStarter: true, minutes: 480, goals: 0, assists: 1, rating: 7.2 },
    { playerName: "Nabil Bentaleb", position: "Mediocampista", number: 14, isStarter: true, minutes: 420, goals: 0, assists: 0, rating: 6.8 },
    { playerName: "Houssem Aouar", position: "Mediocampista", number: 11, isStarter: true, minutes: 510, goals: 1, assists: 1, rating: 7.0 },
    { playerName: "Riyad Mahrez", position: "Delantero", number: 7, isStarter: true, minutes: 540, goals: 2, assists: 3, rating: 7.3 },
    { playerName: "Baghdad Bounedjah", position: "Delantero", number: 9, isStarter: true, minutes: 490, goals: 3, assists: 0, rating: 7.1 },
    { playerName: "Amine Gouiri", position: "Delantero", number: 10, isStarter: false, minutes: 310, goals: 1, assists: 1, rating: 6.9 }
  ],
  "rd congo": [
    { playerName: "Lionel Mpasi", position: "Arquero", number: 1, isStarter: true, minutes: 540, goals: 0, assists: 0, rating: 7.0 },
    { playerName: "Chancel Mbemba", position: "Defensa", number: 22, isStarter: true, minutes: 630, goals: 1, assists: 0, rating: 7.3 },
    { playerName: "Dylan Batubinsika", position: "Defensa", number: 2, isStarter: true, minutes: 540, goals: 0, assists: 0, rating: 6.8 },
    { playerName: "Gédéon Kalulu", position: "Defensa", number: 24, isStarter: true, minutes: 490, goals: 0, assists: 1, rating: 6.7 },
    { playerName: "Arthur Masuaku", position: "Defensa", number: 26, isStarter: true, minutes: 610, goals: 1, assists: 1, rating: 7.1 },
    { playerName: "Samuel Moutoussamy", position: "Mediocampista", number: 8, isStarter: true, minutes: 630, goals: 0, assists: 1, rating: 6.9 },
    { playerName: "Charles Pickel", position: "Mediocampista", number: 18, isStarter: true, minutes: 540, goals: 0, assists: 0, rating: 6.8 },
    { playerName: "Gaël Kakuta", position: "Mediocampista", number: 14, isStarter: false, minutes: 310, goals: 0, assists: 2, rating: 7.0 },
    { playerName: "Yoane Wissa", position: "Delantero", number: 20, isStarter: true, minutes: 610, goals: 3, assists: 1, rating: 7.4 },
    { playerName: "Cédric Bakambu", position: "Delantero", number: 17, isStarter: true, minutes: 480, goals: 1, assists: 0, rating: 6.8 },
    { playerName: "Meschack Elia", position: "Delantero", number: 13, isStarter: false, minutes: 290, goals: 2, assists: 1, rating: 7.1 }
  ]
};
