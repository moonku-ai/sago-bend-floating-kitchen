// The twelve fish of Sago Bend. Every species belongs to one of the three
// casting spots, has a rarity weight inside that spot, a weight range in
// kilograms, a market value per kilogram, and a fight profile: how hard it
// pulls (strength), how often it changes direction (dash), and how long the
// reel fight lasts before it tires. Colours drive the hand-drawn fish art.
export const SPOTS = [
  {
    id: 'roots', name: 'Mangrove Roots', key: '1',
    blurb: 'Shaded snags. Small, quick, plentiful.',
    sky: ['#bfe8dd', '#eaf6e9'], water: ['#2e8f86', '#14555c'], deep: '#0d3f47',
  },
  {
    id: 'sandbar', name: 'White Sandbar', key: '2',
    blurb: 'Bright shallows. The lunch crowd lives here.',
    sky: ['#aee3f2', '#fdf3d8'], water: ['#37b6b0', '#17707e'], deep: '#0f4c5c',
  },
  {
    id: 'channel', name: 'Deep Channel', key: '3',
    blurb: 'Cold green water. Fewer bites, heavier fish.',
    sky: ['#9fd3e8', '#e8f2e4'], water: ['#1f7a8c', '#0b3d55'], deep: '#07293d',
  },
];

export const SPECIES = [
  // Mangrove Roots
  { id: 'glassfin', name: 'Glassfin Minnow', spot: 0, weight: 34, kg: [0.08, 0.3], value: 14,
    strength: 0.35, dash: 0.8, stamina: 0.55, body: '#cfe8d8', fin: '#7fc7a5', stripe: '#3f8f6f', shape: 'slim' },
  { id: 'ember', name: 'Ember Perch', spot: 0, weight: 26, kg: [0.3, 0.9], value: 22,
    strength: 0.55, dash: 0.6, stamina: 0.8, body: '#f2a65a', fin: '#d96f32', stripe: '#8c3b12', shape: 'round' },
  { id: 'mudcat', name: 'Mudwhisker Cat', spot: 0, weight: 20, kg: [0.8, 2.4], value: 18,
    strength: 0.8, dash: 0.35, stamina: 1.1, body: '#7a6a8f', fin: '#57496e', stripe: '#3c3152', shape: 'cat' },
  { id: 'kingfisher', name: 'Kingfisher Bream', spot: 0, weight: 8, kg: [0.6, 1.6], value: 46,
    strength: 0.9, dash: 1.0, stamina: 1.0, body: '#2fa8c9', fin: '#f08a3c', stripe: '#14586e', shape: 'round' },
  // White Sandbar
  { id: 'sardine', name: 'Silver Sardine', spot: 1, weight: 32, kg: [0.1, 0.35], value: 16,
    strength: 0.4, dash: 0.9, stamina: 0.5, body: '#d9e6ea', fin: '#93b7c4', stripe: '#5b8296', shape: 'slim' },
  { id: 'coral', name: 'Coral Snapper', spot: 1, weight: 24, kg: [0.7, 2.0], value: 34,
    strength: 0.85, dash: 0.55, stamina: 1.05, body: '#ef7d6b', fin: '#c94f42', stripe: '#7e2a22', shape: 'round' },
  { id: 'ribbon', name: 'Ribbon Eel', spot: 1, weight: 16, kg: [0.5, 1.8], value: 30,
    strength: 0.75, dash: 1.2, stamina: 0.95, body: '#58b368', fin: '#2f7d46', stripe: '#e9f5c9', shape: 'eel' },
  { id: 'sun', name: 'Sunscale Pomfret', spot: 1, weight: 9, kg: [0.9, 2.6], value: 58,
    strength: 1.0, dash: 0.7, stamina: 1.2, body: '#f6c453', fin: '#e08a2e', stripe: '#9a5a12', shape: 'disc' },
  // Deep Channel
  { id: 'grouper', name: 'Lantern Grouper', spot: 2, weight: 26, kg: [1.6, 4.5], value: 40,
    strength: 1.25, dash: 0.4, stamina: 1.45, body: '#4a7d6b', fin: '#2f5747', stripe: '#d8e6c3', shape: 'round' },
  { id: 'trevally', name: 'Bluefin Trevally', spot: 2, weight: 22, kg: [1.2, 3.8], value: 44,
    strength: 1.35, dash: 0.9, stamina: 1.3, body: '#3d7ea6', fin: '#24506e', stripe: '#bfe0ee', shape: 'slim' },
  { id: 'ray', name: 'Spotted Whipray', spot: 2, weight: 12, kg: [2.5, 7.0], value: 38,
    strength: 1.5, dash: 0.3, stamina: 1.7, body: '#8a7f9e', fin: '#655a7a', stripe: '#efe9f7', shape: 'ray' },
  { id: 'sago', name: 'Old Sago Sturgeon', spot: 2, weight: 5, kg: [4.0, 11.0], value: 95,
    strength: 1.8, dash: 0.5, stamina: 2.1, body: '#5c6e58', fin: '#3d4d3a', stripe: '#e5d9a8', shape: 'cat' },
];

export const ORDERS = [
  { cook: 'Mak Sari', dish: 'Sour Glassfin Soup', wants: ['glassfin', 'glassfin', 'ember'], tip: 26 },
  { cook: 'Pak Bimo', dish: 'Ember Perch Sambal', wants: ['ember', 'ember', 'sardine'], tip: 30 },
  { cook: 'Nona Lila', dish: 'Coral Snapper Grill', wants: ['coral', 'sardine', 'sardine'], tip: 44 },
  { cook: 'Chef Arun', dish: 'Sunscale Pomfret Curry', wants: ['sun', 'coral'], tip: 70 },
  { cook: 'Mak Sari', dish: 'Mudwhisker Claypot', wants: ['mudcat', 'mudcat', 'glassfin'], tip: 48 },
  { cook: 'Pak Bimo', dish: 'Ribbon Eel Satay', wants: ['ribbon', 'ribbon', 'ember'], tip: 52 },
  { cook: 'Nona Lila', dish: 'Kingfisher Bream Steam', wants: ['kingfisher', 'sardine'], tip: 66 },
  { cook: 'Chef Arun', dish: 'Lantern Grouper Feast', wants: ['grouper', 'trevally'], tip: 95 },
  { cook: 'Mak Sari', dish: 'Trevally Lime Ceviche', wants: ['trevally', 'trevally', 'sardine'], tip: 88 },
  { cook: 'Chef Arun', dish: 'The Old Sago Banquet', wants: ['sago'], tip: 160 },
];

export const UPGRADES = [
  { id: 'rod', name: 'Bamboo Rod', levels: ['Driftwood stick', 'Split bamboo', 'Carbon weave', 'Sago-heart master rod'],
    costs: [0, 60, 150, 320], blurb: 'Widens the green tension zone.' },
  { id: 'line', name: 'Fishing Line', levels: ['Cotton twine', 'Braided palm', 'Silk-core braid', 'Harbour steel leader'],
    costs: [0, 55, 140, 300], blurb: 'Line survives longer in the red.' },
  { id: 'bait', name: 'Bait Basket', levels: ['Bread crumbs', 'River shrimp', 'Fermented sago', 'Golden lure box'],
    costs: [0, 50, 130, 280], blurb: 'Faster bites, rarer fish.' },
  { id: 'creel', name: 'Kitchen Creel', levels: ['Woven basket', 'Ice box', 'Live-well tank', 'Floating pantry'],
    costs: [0, 70, 170, 360], blurb: 'Order tips grow by 25% a level.' },
];

export function speciesById(id) { return SPECIES.find((s) => s.id === id); }
