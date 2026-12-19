export const TEAMS = [
  { id: 'bianca', nome: 'Squadra Bianca', giocatori: ['Daniele', 'Michele'], bg: '#ffffff', fg: '#111111' },
  { id: 'nera', nome: 'Squadra Nera', giocatori: ['Giuseppe', 'Matteo'], bg: '#111111', fg: '#ffffff' },
  { id: 'blu', nome: 'Squadra Blu', giocatori: ['Giammarco', 'Stefano'], bg: '#1f4fd8', fg: '#ffffff' },
  { id: 'rossa', nome: 'Squadra Rossa', giocatori: ['Emma', 'Andrea'], bg: '#d92b2b', fg: '#ffffff' },
];

export const TEAM_IDS = TEAMS.map((t) => t.id);
export const team = (id) => TEAMS.find((t) => t.id === id);

export function ordineValido(o) {
  return (
    Array.isArray(o) &&
    o.length === 4 &&
    new Set(o).size === 4 &&
    o.every((x) => TEAM_IDS.includes(x))
  );
}

// Posizioni indovinate (0-4)
export function punti(ordine, classifica) {
  if (!classifica) return 0;
  return ordine.reduce((n, id, i) => n + (classifica[i] === id ? 1 : 0), 0);
}
