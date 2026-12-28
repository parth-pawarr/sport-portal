const FIRST_NAMES = [
  'Aarav',
  'Aditi',
  'Aishwarya',
  'Akash',
  'Amita',
  'Ananya',
  'Aniket',
  'Arjun',
  'Bhavna',
  'Dev',
  'Diya',
  'Isha',
  'Ishaan',
  'Kabir',
  'Kavya',
  'Kiran',
  'Mira',
  'Neha',
  'Nikhil',
  'Om',
  'Pranav',
  'Priya',
  'Rohan',
  'Saanvi',
  'Sahil',
  'Sanjay',
  'Shruti',
  'Tanvi',
  'Vedant',
  'Yash',
];
const LAST_NAMES = [
  'Bhosale',
  'Chavan',
  'Deshmukh',
  'Jadhav',
  'Joshi',
  'Kulkarni',
  'More',
  'Naik',
  'Patil',
  'Pawar',
  'Rane',
  'Shinde',
  'Sonavane',
  'Thakur',
  'Wagh',
  'Dixit',
  'Kale',
  'Mane',
  'Sawant',
  'Gokhale',
];
const SPORTS = ['football', 'cricket', 'volleyball', 'kabaddi'];
const TEAM_SIZE = { football: 11, cricket: 11, volleyball: 6, kabaddi: 7 };

function random(seed) {
  let state = seed >>> 0;
  return () => {
    state += 0x6d2b79f5;
    let value = state;
    value = Math.imul(value ^ (value >>> 15), value | 1);
    value ^= value + Math.imul(value ^ (value >>> 7), value | 61);
    return ((value ^ (value >>> 14)) >>> 0) / 4294967296;
  };
}

function shuffled(values, next) {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(next() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function generatePlayerPlan({ departments, playersPerDept, seed, extraTeams }) {
  const next = random(seed);
  const players = [];
  const byDeptSport = new Map();
  let sequence = 1;
  for (let deptIndex = 0; deptIndex < departments.length; deptIndex++) {
    const department = departments[deptIndex];
    const offset = Math.floor(next() * SPORTS.length);
    const rows = Array.from({ length: playersPerDept }, (_, localIndex) => {
      const first = FIRST_NAMES[Math.floor(next() * FIRST_NAMES.length)];
      const last = LAST_NAMES[Math.floor(next() * LAST_NAMES.length)];
      return {
        sequence: sequence++,
        first,
        last,
        department,
        name: `${first} ${last}`,
        email: `${first.toLowerCase()}.${last.toLowerCase()}.${String(sequence - 1).padStart(3, '0')}@seed.example`,
        enrollment_no: `SD${seed}-${String(sequence - 1).padStart(5, '0')}`,
        year: 1 + Math.floor(next() * 4),
        phone: `+1999555${String(sequence - 1).padStart(4, '0')}`,
        sports: new Set([SPORTS[(localIndex + offset) % SPORTS.length]]),
      };
    });
    for (const sport of SPORTS) {
      const extraFootball =
        sport === 'football' && deptIndex < extraTeams ? TEAM_SIZE.football : 0;
      const target = TEAM_SIZE[sport] + extraFootball;
      let candidates = shuffled(rows, next).filter(
        (player) => !player.sports.has(sport),
      );
      while (
        rows.filter((player) => player.sports.has(sport)).length < target
      ) {
        const player = candidates.find((item) => item.sports.size < 3);
        if (!player) break;
        player.sports.add(sport);
        candidates = candidates.filter((item) => item !== player);
      }
    }
    for (const player of rows) {
      player.sports = [...player.sports];
      players.push(player);
      for (const sport of player.sports) {
        const key = `${department}:${sport}`;
        byDeptSport.set(key, [...(byDeptSport.get(key) ?? []), player]);
      }
    }
  }
  return { players, byDeptSport };
}

module.exports = { SPORTS, TEAM_SIZE, generatePlayerPlan };
