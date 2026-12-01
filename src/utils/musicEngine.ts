import { soundFX } from './sound';

export type MusicZone =
  | 'NONE'
  | 'HOME'
  | 'CATEGORIES'
  | 'PLAYING'
  | 'CELEBRATION';

type InstrumentType = 'pluck' | 'brass' | 'pad' | 'bell' | 'bass' | 'marimba';

interface TrackComposition {
  id: string;
  title: string;
  zone: Exclude<MusicZone, 'NONE'>;
  bpm: number;
  durationSec: number; // 15 à 20s max pour les playlists d'ambiance
  baseGain: number;
  filterHz: number;
  stepsPerBeat: number; // 4 = double-croches
  patternSteps: number; // nombre de pas dans la boucle harmonique
  kick: number[];
  snare: number[];
  hat: number[];
  tom: number[];
  bassMidi: (number | null)[];
  leadMidi: (number | null)[];
  chordMidi: (number[] | null)[];
  leadInstrument: InstrumentType;
  chordInstrument: InstrumentType;
}

function midiToFreq(midi: number): number {
  return 440 * Math.pow(2, (midi - 69) / 12);
}

// ---------------------------------------------------------------------------
// COMPOSITIONS ORIGINALES MANA ENTELO (100% originales, libres de droits)
// Inspirées par l'énergie festive, percussive et fédératrice des grandes
// compétitions internationales et des grands jeux vidéo modernes.
// ---------------------------------------------------------------------------

const HOME_TRACKS: TrackComposition[] = [
  {
    id: 'home-epic',
    title: 'Horizon des Champions',
    zone: 'HOME',
    bpm: 124,
    durationSec: 17.5,
    baseGain: 0.26,
    filterHz: 4200,
    stepsPerBeat: 4,
    patternSteps: 32,
    kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0],
    snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0],
    hat: [1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 0, 1, 1, 1, 0],
    tom: [0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0],
    bassMidi: [
      36, null, 36, null, null, null, 36, null, 43, null, 43, null, null, null, 43, null,
      44, null, 44, null, null, null, 44, null, 41, null, 41, null, 43, null, 43, null,
    ],
    chordMidi: [
      [60, 63, 67], null, null, null, null, null, [60, 63, 67], null,
      [58, 62, 67], null, null, null, null, null, null, null,
      [56, 60, 63], null, null, null, null, null, [56, 60, 63], null,
      [53, 56, 60], null, null, null, [55, 59, 62], null, null, null,
    ],
    leadMidi: [
      72, null, 75, null, 79, null, 75, null, 74, null, 72, null, 70, null, null, null,
      72, null, 75, null, 79, null, 84, null, 82, null, 79, null, 75, null, 74, null,
    ],
    leadInstrument: 'brass',
    chordInstrument: 'pad',
  },
  {
    id: 'home-festive',
    title: 'Soleil du Stade',
    zone: 'HOME',
    bpm: 128,
    durationSec: 16.8,
    baseGain: 0.25,
    filterHz: 4600,
    stepsPerBeat: 4,
    patternSteps: 32,
    kick: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0],
    snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 1],
    hat: [1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 1, 1, 0, 1, 1],
    tom: [0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 0],
    bassMidi: [
      43, null, null, 43, null, null, 47, null, 40, null, null, 40, null, null, 43, null,
      36, null, null, 36, null, null, 40, null, 38, null, null, 38, 40, null, 42, null,
    ],
    chordMidi: [
      [67, 71, 74], null, null, [67, 71, 74], null, null, null, null,
      [64, 67, 71], null, null, [64, 67, 71], null, null, null, null,
      [60, 64, 67], null, null, [60, 64, 67], null, null, null, null,
      [62, 66, 69], null, null, null, [62, 66, 69], null, null, null,
    ],
    leadMidi: [
      79, null, 83, 86, null, 83, 79, null, 76, null, 79, 83, null, 79, null, null,
      72, null, 76, 79, null, 76, 74, null, 74, null, 78, 81, null, 79, 78, null,
    ],
    leadInstrument: 'marimba',
    chordInstrument: 'pluck',
  },
  {
    id: 'home-modern',
    title: 'Nuit Électrique',
    zone: 'HOME',
    bpm: 120,
    durationSec: 18.0,
    baseGain: 0.25,
    filterHz: 3900,
    stepsPerBeat: 4,
    patternSteps: 32,
    kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0],
    snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
    hat: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0],
    tom: [0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0],
    bassMidi: [
      33, null, 45, null, 33, null, 45, null, 41, null, 53, null, 41, null, 53, null,
      36, null, 48, null, 36, null, 48, null, 43, null, 55, null, 43, null, 40, null,
    ],
    chordMidi: [
      [57, 60, 64], null, null, null, null, null, null, null,
      [53, 57, 60], null, null, null, null, null, null, null,
      [60, 64, 67], null, null, null, null, null, null, null,
      [55, 59, 62], null, null, null, null, null, null, null,
    ],
    leadMidi: [
      69, null, 72, null, 76, null, 72, 76, 81, null, 79, null, 76, null, null, null,
      72, null, 76, null, 79, null, 76, 74, 72, null, 71, null, 67, null, null, null,
    ],
    leadInstrument: 'pluck',
    chordInstrument: 'pad',
  },
  {
    id: 'home-competition',
    title: 'Ferveur Finale',
    zone: 'HOME',
    bpm: 130,
    durationSec: 17.2,
    baseGain: 0.26,
    filterHz: 4500,
    stepsPerBeat: 4,
    patternSteps: 32,
    kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0],
    snare: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 1, 0, 1],
    hat: [1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 0, 1, 0, 1, 1],
    tom: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 0],
    bassMidi: [
      38, null, 38, null, 50, null, 38, null, 45, null, 45, null, 57, null, 45, null,
      47, null, 47, null, 59, null, 47, null, 43, null, 43, null, 45, null, 45, null,
    ],
    chordMidi: [
      [62, 66, 69], null, null, null, [62, 66, 69], null, null, null,
      [57, 61, 64], null, null, null, [57, 61, 64], null, null, null,
      [59, 62, 66], null, null, null, [59, 62, 66], null, null, null,
      [55, 59, 62], null, null, null, [57, 61, 64], null, null, null,
    ],
    leadMidi: [
      74, null, 78, 81, null, 81, 78, null, 76, null, 81, 85, null, 81, null, null,
      74, null, 78, 83, null, 81, 78, null, 79, null, 78, 76, null, 74, null, null,
    ],
    leadInstrument: 'brass',
    chordInstrument: 'pluck',
  },
];

const CATEGORY_TRACKS: TrackComposition[] = [
  {
    id: 'cat-soft-dynamic',
    title: 'Élan Serein',
    zone: 'CATEGORIES',
    bpm: 112,
    durationSec: 17.5,
    baseGain: 0.22,
    filterHz: 3400,
    stepsPerBeat: 4,
    patternSteps: 32,
    kick: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0],
    snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hat: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1],
    tom: [0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0],
    bassMidi: [
      41, null, null, null, 41, null, 48, null, 36, null, null, null, 36, null, 43, null,
      38, null, null, null, 38, null, 45, null, 46, null, null, null, 48, null, null, null,
    ],
    chordMidi: [
      [65, 69, 72], null, null, null, null, null, null, null,
      [60, 64, 67], null, null, null, null, null, null, null,
      [62, 65, 69], null, null, null, null, null, null, null,
      [58, 62, 65], null, null, null, [60, 64, 67], null, null, null,
    ],
    leadMidi: [
      77, null, 81, null, 84, null, 81, null, 79, null, 76, null, 72, null, null, null,
      74, null, 77, null, 81, null, 77, null, 74, null, 76, null, 79, null, null, null,
    ],
    leadInstrument: 'marimba',
    chordInstrument: 'pad',
  },
  {
    id: 'cat-videogame',
    title: 'Arcade Prism',
    zone: 'CATEGORIES',
    bpm: 122,
    durationSec: 16.5,
    baseGain: 0.22,
    filterHz: 3800,
    stepsPerBeat: 4,
    patternSteps: 32,
    kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0],
    snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1],
    hat: [0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 0],
    tom: [0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0],
    bassMidi: [
      36, null, 48, null, 36, null, 48, null, 33, null, 45, null, 33, null, 45, null,
      41, null, 53, null, 41, null, 53, null, 43, null, 55, null, 43, null, 47, null,
    ],
    chordMidi: [
      [60, 64, 67], null, null, null, null, null, null, null,
      [57, 60, 64], null, null, null, null, null, null, null,
      [65, 69, 72], null, null, null, null, null, null, null,
      [67, 71, 74], null, null, null, null, null, null, null,
    ],
    leadMidi: [
      72, 76, 79, null, 84, null, 79, null, 81, 76, 72, null, 76, null, null, null,
      77, 81, 84, null, 81, null, 77, null, 79, null, 74, null, 76, null, 79, null,
    ],
    leadInstrument: 'pluck',
    chordInstrument: 'pluck',
  },
  {
    id: 'cat-discovery',
    title: 'Quête du Savoir',
    zone: 'CATEGORIES',
    bpm: 104,
    durationSec: 18.5,
    baseGain: 0.21,
    filterHz: 3100,
    stepsPerBeat: 4,
    patternSteps: 32,
    kick: [1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 1, 0],
    snare: [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hat: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 1, 0, 1],
    tom: [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0],
    bassMidi: [
      38, null, null, null, null, null, 45, null, 46, null, null, null, null, null, 41, null,
      43, null, null, null, null, null, 46, null, 45, null, null, null, 40, null, null, null,
    ],
    chordMidi: [
      [62, 65, 69], null, null, null, null, null, null, null,
      [58, 62, 65], null, null, null, null, null, null, null,
      [55, 58, 62], null, null, null, null, null, null, null,
      [57, 61, 64], null, null, null, null, null, null, null,
    ],
    leadMidi: [
      74, null, null, 77, null, null, 81, null, 79, null, null, 77, null, null, 74, null,
      70, null, null, 74, null, null, 77, null, 76, null, null, 74, null, 73, null, null,
    ],
    leadInstrument: 'bell',
    chordInstrument: 'pad',
  },
];

const PLAYING_TRACKS: TrackComposition[] = [
  {
    id: 'quiz-motivating',
    title: 'Cadence Claire',
    zone: 'PLAYING',
    bpm: 118,
    durationSec: 16.5,
    baseGain: 0.14,
    filterHz: 2100,
    stepsPerBeat: 4,
    patternSteps: 32,
    kick: [1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 0, 0],
    snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hat: [1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0],
    tom: [0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0],
    bassMidi: [
      40, null, 40, null, null, null, 40, null, 43, null, 43, null, null, null, 43, null,
      45, null, 45, null, null, null, 45, null, 47, null, 47, null, 43, null, null, null,
    ],
    chordMidi: [
      [64, 67, 71], null, null, null, null, null, null, null,
      [67, 71, 74], null, null, null, null, null, null, null,
      [69, 72, 76], null, null, null, null, null, null, null,
      [59, 64, 67], null, null, null, null, null, null, null,
    ],
    leadMidi: [
      76, null, null, 79, null, null, 76, null, 74, null, null, 71, null, null, null, null,
      72, null, null, 76, null, null, 79, null, 78, null, null, 76, null, null, null, null,
    ],
    leadInstrument: 'pluck',
    chordInstrument: 'pad',
  },
  {
    id: 'quiz-competition',
    title: 'Défi Chrono',
    zone: 'PLAYING',
    bpm: 124,
    durationSec: 17.0,
    baseGain: 0.14,
    filterHz: 2300,
    stepsPerBeat: 4,
    patternSteps: 32,
    kick: [1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0],
    snare: [0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hat: [1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0, 1, 1, 1, 0],
    tom: [0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0],
    bassMidi: [
      45, null, null, 45, null, null, 45, null, 41, null, null, 41, null, null, 41, null,
      43, null, null, 43, null, null, 43, null, 40, null, null, 40, 43, null, null, null,
    ],
    chordMidi: [
      [57, 60, 64], null, null, null, null, null, null, null,
      [53, 57, 60], null, null, null, null, null, null, null,
      [55, 59, 62], null, null, null, null, null, null, null,
      [52, 55, 59], null, null, null, null, null, null, null,
    ],
    leadMidi: [
      69, null, 72, null, 76, null, null, null, 77, null, 76, null, 72, null, null, null,
      74, null, 71, null, 67, null, null, null, 71, null, 72, null, 74, null, null, null,
    ],
    leadInstrument: 'marimba',
    chordInstrument: 'pad',
  },
  {
    id: 'quiz-energetic',
    title: 'Impulsion Rapide',
    zone: 'PLAYING',
    bpm: 128,
    durationSec: 16.0,
    baseGain: 0.135,
    filterHz: 2250,
    stepsPerBeat: 4,
    patternSteps: 32,
    kick: [1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 0, 1, 0, 1, 0],
    snare: [0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 0, 0, 1, 0, 0, 0],
    hat: [0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 1, 0, 0, 1, 0, 0, 0, 1, 0, 0, 0, 1, 0, 0, 1, 1, 0],
    tom: [0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0],
    bassMidi: [
      43, null, 43, null, 55, null, 43, null, 48, null, 48, null, 60, null, 48, null,
      46, null, 46, null, 58, null, 46, null, 45, null, 45, null, 50, null, 50, null,
    ],
    chordMidi: [
      [55, 58, 62], null, null, null, null, null, null, null,
      [60, 63, 67], null, null, null, null, null, null, null,
      [58, 62, 65], null, null, null, null, null, null, null,
      [57, 62, 66], null, null, null, null, null, null, null,
    ],
    leadMidi: [
      74, null, 79, null, 74, null, 70, null, 72, null, 75, null, 79, null, null, null,
      74, null, 77, null, 82, null, 77, null, 74, null, 72, null, 70, null, null, null,
    ],
    leadInstrument: 'bell',
    chordInstrument: 'pad',
  },
];

const CELEBRATION_TRACK: TrackComposition = {
  id: 'result-worldcup-celebration',
  title: 'Trophée du Monde',
  zone: 'CELEBRATION',
  bpm: 132,
  durationSec: 18.0,
  baseGain: 0.28,
  filterHz: 5200,
  stepsPerBeat: 4,
  patternSteps: 32,
  kick: [1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 0, 1, 1, 0, 1, 0, 1, 0, 1, 0, 1, 1, 1, 0],
  snare: [0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 0, 0, 0, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 1, 0, 1, 1],
  hat: [1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1, 1],
  tom: [0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 0, 1, 0, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1, 0, 1],
  bassMidi: [
    36, null, 36, null, 48, null, 36, null, 43, null, 43, null, 55, null, 43, null,
    45, null, 45, null, 57, null, 45, null, 41, null, 41, null, 43, null, 43, null,
  ],
  chordMidi: [
    [60, 64, 67], null, [60, 64, 67], null, null, null, [60, 64, 67], null,
    [55, 59, 62], null, [55, 59, 62], null, null, null, [55, 59, 62], null,
    [57, 60, 64], null, [57, 60, 64], null, null, null, [57, 60, 64], null,
    [53, 57, 60], null, null, null, [55, 59, 62], null, [55, 59, 62], null,
  ],
  leadMidi: [
    72, null, 76, 79, null, 84, 83, null, 79, null, 74, 79, null, 83, 81, null,
    76, null, 79, 81, null, 84, 83, null, 81, null, 79, 77, null, 79, 84, null,
  ],
  leadInstrument: 'brass',
  chordInstrument: 'marimba',
};

const PLAYLISTS: Record<Exclude<MusicZone, 'NONE'>, TrackComposition[]> = {
  HOME: HOME_TRACKS,
  CATEGORIES: CATEGORY_TRACKS,
  PLAYING: PLAYING_TRACKS,
  CELEBRATION: [CELEBRATION_TRACK],
};

class MusicEngine {
  private musicBus: GainNode | null = null;
  private duckBus: GainNode | null = null;
  private filterNode: BiquadFilterNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;

  private enabled = true;
  private userVolume = 0.65;
  private isDucked = false;

  private currentZone: MusicZone = 'NONE';
  private trackIndexByZone: Record<Exclude<MusicZone, 'NONE'>, number> = {
    HOME: 0,
    CATEGORIES: 0,
    PLAYING: 0,
    CELEBRATION: 0,
  };

  private schedulerTimer: number | null = null;
  private trackElapsedTimer: number | null = null;
  private fadeTimer: number | null = null;
  private activeTrack: TrackComposition | null = null;
  private nextStepTime = 0;
  private currentStep = 0;
  private trackStartTimeMs = 0;

  private ensureGraph(): AudioContext | null {
    const ctx = soundFX.getSharedContext();
    if (!ctx) return null;

    if (!this.musicBus) {
      this.filterNode = ctx.createBiquadFilter();
      this.filterNode.type = 'lowpass';
      this.filterNode.frequency.value = 4200;
      this.filterNode.Q.value = 0.6;

      this.duckBus = ctx.createGain();
      this.duckBus.gain.value = 1;

      this.musicBus = ctx.createGain();
      this.musicBus.gain.value = 0;

      this.filterNode.connect(this.duckBus);
      this.duckBus.connect(this.musicBus);
      this.musicBus.connect(ctx.destination);
    }

    if (!this.noiseBuffer) {
      // Pré-génère un buffer de bruit blanc propre (0.4s) pour caisse claire & shaker
      const sampleCount = Math.floor(ctx.sampleRate * 0.4);
      const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < sampleCount; i++) {
        data[i] = Math.random() * 2 - 1;
      }
      this.noiseBuffer = buffer;
    }

    return ctx;
  }

  public preload() {
    this.ensureGraph();
  }

  public setEnabled(val: boolean) {
    this.enabled = val;
    if (!val) {
      this.fadeOutAndStop(250);
    } else if (this.currentZone !== 'NONE') {
      this.startCurrentZoneTrack();
    }
  }

  public setVolume(val: number) {
    this.userVolume = Math.max(0, Math.min(1, val));
    this.syncGain();
  }

  public setDucking(ducked: boolean) {
    this.isDucked = ducked;
    const ctx = this.ensureGraph();
    if (!ctx || !this.duckBus) return;
    const target = ducked ? 0.2 : 1.0;
    this.duckBus.gain.cancelScheduledValues(ctx.currentTime);
    this.duckBus.gain.setTargetAtTime(
      target,
      ctx.currentTime,
      ducked ? 0.08 : 0.18
    );
  }

  public getCurrentTrackInfo(): { id: string; title: string } | null {
    if (!this.activeTrack || !this.enabled || this.currentZone === 'NONE') {
      return null;
    }
    return { id: this.activeTrack.id, title: this.activeTrack.title };
  }

  private syncGain() {
    const ctx = this.ensureGraph();
    if (!ctx || !this.musicBus || !this.activeTrack) return;
    const target = this.enabled
      ? this.activeTrack.baseGain * this.userVolume
      : 0;
    this.musicBus.gain.cancelScheduledValues(ctx.currentTime);
    this.musicBus.gain.setTargetAtTime(target, ctx.currentTime, 0.08);
  }

  public setZone(zone: MusicZone) {
    if (zone === this.currentZone && this.schedulerTimer !== null) {
      return;
    }
    this.currentZone = zone;

    if (this.fadeTimer !== null) {
      window.clearTimeout(this.fadeTimer);
      this.fadeTimer = null;
    }

    if (zone === 'NONE' || !this.enabled) {
      this.fadeOutAndStop(420);
      return;
    }

    if (this.schedulerTimer !== null) {
      // Transition fluide entre deux zones musicales
      this.fadeOutAndStop(320, () => {
        if (this.currentZone === zone && this.enabled) {
          this.startCurrentZoneTrack();
        }
      });
    } else {
      this.startCurrentZoneTrack();
    }
  }

  public onAudioUnlocked() {
    if (this.enabled && this.currentZone !== 'NONE' && !this.schedulerTimer) {
      this.startCurrentZoneTrack();
    }
  }

  private fadeOutAndStop(fadeMs: number, afterFade?: () => void) {
    const ctx = this.ensureGraph();
    if (ctx && this.musicBus) {
      this.musicBus.gain.cancelScheduledValues(ctx.currentTime);
      this.musicBus.gain.setTargetAtTime(0, ctx.currentTime, fadeMs / 3500);
    }

    if (this.fadeTimer !== null) {
      window.clearTimeout(this.fadeTimer);
    }

    this.fadeTimer = window.setTimeout(() => {
      this.fadeTimer = null;
      this.stopSchedulerOnly();
      afterFade?.();
    }, fadeMs);
  }

  private stopSchedulerOnly() {
    if (this.schedulerTimer !== null) {
      window.clearInterval(this.schedulerTimer);
      this.schedulerTimer = null;
    }
    if (this.trackElapsedTimer !== null) {
      window.clearTimeout(this.trackElapsedTimer);
      this.trackElapsedTimer = null;
    }
    this.activeTrack = null;
  }

  private startCurrentZoneTrack() {
    if (!this.enabled || this.currentZone === 'NONE') return;
    const ctx = this.ensureGraph();
    if (!ctx || !this.musicBus || !this.filterNode) return;

    if (ctx.state === 'suspended') {
      // Attend le déblocage utilisateur sur Android/iOS sans accumuler de boucle fantôme
      return;
    }

    // Ne jamais jouer deux musiques simultanément
    this.stopSchedulerOnly();

    const zone = this.currentZone;
    const list = PLAYLISTS[zone];
    const idx = this.trackIndexByZone[zone] % list.length;
    const track = list[idx];

    this.activeTrack = track;
    this.currentStep = 0;
    this.nextStepTime = ctx.currentTime + 0.05;
    this.trackStartTimeMs = Date.now();

    this.filterNode.frequency.setTargetAtTime(
      track.filterHz,
      ctx.currentTime,
      0.08
    );

    const targetGain = track.baseGain * this.userVolume;
    this.musicBus.gain.cancelScheduledValues(ctx.currentTime);
    this.musicBus.gain.setValueAtTime(0.0001, ctx.currentTime);
    this.musicBus.gain.linearRampToValueAtTime(
      targetGain,
      ctx.currentTime + 0.45
    );

    // Planificateur de haute précision (lookahead 140ms)
    this.schedulerTimer = window.setInterval(() => {
      this.scheduleAhead();
    }, 40);

    // Enchaînement automatique sur le morceau suivant à la fin de l'extrait (15–20s)
    if (list.length > 1 || zone === 'HOME' || zone === 'CATEGORIES' || zone === 'PLAYING') {
      this.trackElapsedTimer = window.setTimeout(() => {
        if (this.currentZone !== zone || !this.enabled) return;
        this.advanceToNextTrackInZone(zone);
      }, track.durationSec * 1000);
    }
  }

  private advanceToNextTrackInZone(zone: Exclude<MusicZone, 'NONE'>) {
    const list = PLAYLISTS[zone];
    const currentIdx = this.trackIndexByZone[zone];
    // Évite toute répétition immédiate
    this.trackIndexByZone[zone] = (currentIdx + 1) % list.length;

    this.fadeOutAndStop(380, () => {
      if (this.currentZone === zone && this.enabled) {
        this.startCurrentZoneTrack();
      }
    });
  }

  private scheduleAhead() {
    const ctx = this.ensureGraph();
    const track = this.activeTrack;
    if (!ctx || !track || ctx.state !== 'running') return;

    const secondsPerStep = 60 / track.bpm / track.stepsPerBeat;
    const lookaheadSec = 0.14;

    while (this.nextStepTime < ctx.currentTime + lookaheadSec) {
      this.scheduleStep(track, this.currentStep, this.nextStepTime, secondsPerStep);
      this.nextStepTime += secondsPerStep;
      this.currentStep = (this.currentStep + 1) % track.patternSteps;
    }
  }

  private scheduleStep(
    track: TrackComposition,
    step: number,
    time: number,
    stepDur: number
  ) {
    const ctx = this.ensureGraph();
    if (!ctx || !this.filterNode) return;

    if (track.kick[step]) this.triggerKick(ctx, this.filterNode, time);
    if (track.snare[step]) this.triggerSnare(ctx, this.filterNode, time);
    if (track.hat[step]) this.triggerHat(ctx, this.filterNode, time);
    if (track.tom[step]) this.triggerTom(ctx, this.filterNode, time);

    const bass = track.bassMidi[step];
    if (bass !== null) {
      this.triggerInstrument(
        ctx,
        this.filterNode,
        midiToFreq(bass),
        time,
        stepDur * 1.9,
        'bass',
        0.34
      );
    }

    const chord = track.chordMidi[step];
    if (chord) {
      for (const note of chord) {
        this.triggerInstrument(
          ctx,
          this.filterNode,
          midiToFreq(note),
          time,
          stepDur * 4.5,
          track.chordInstrument,
          0.11
        );
      }
    }

    const lead = track.leadMidi[step];
    if (lead !== null) {
      this.triggerInstrument(
        ctx,
        this.filterNode,
        midiToFreq(lead),
        time,
        stepDur * 1.75,
        track.leadInstrument,
        0.2
      );
    }
  }

  private triggerKick(ctx: AudioContext, dest: AudioNode, time: number) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(132, time);
    osc.frequency.exponentialRampToValueAtTime(42, time + 0.11);

    gain.gain.setValueAtTime(0.001, time);
    gain.gain.linearRampToValueAtTime(0.55, time + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.2);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + 0.22);
  }

  private triggerSnare(ctx: AudioContext, dest: AudioNode, time: number) {
    if (!this.noiseBuffer) return;
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1850;
    filter.Q.value = 0.8;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.24, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.13);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    noise.start(time);
    noise.stop(time + 0.14);
  }

  private triggerHat(ctx: AudioContext, dest: AudioNode, time: number) {
    if (!this.noiseBuffer) return;
    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = 'highpass';
    filter.frequency.value = 6800;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.075, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.045);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(dest);
    noise.start(time);
    noise.stop(time + 0.055);
  }

  private triggerTom(ctx: AudioContext, dest: AudioNode, time: number) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(195, time);
    osc.frequency.exponentialRampToValueAtTime(115, time + 0.09);

    gain.gain.setValueAtTime(0.18, time);
    gain.gain.exponentialRampToValueAtTime(0.0001, time + 0.11);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + 0.12);
  }

  private triggerInstrument(
    ctx: AudioContext,
    dest: AudioNode,
    freq: number,
    time: number,
    duration: number,
    instrument: InstrumentType,
    level: number
  ) {
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    if (instrument === 'bass') {
      osc.type = 'triangle';
      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(level, time + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    } else if (instrument === 'brass') {
      osc.type = 'sawtooth';
      const brassFilter = ctx.createBiquadFilter();
      brassFilter.type = 'lowpass';
      brassFilter.frequency.setValueAtTime(900, time);
      brassFilter.frequency.exponentialRampToValueAtTime(2600, time + 0.05);
      brassFilter.frequency.exponentialRampToValueAtTime(1200, time + duration);

      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(level * 0.72, time + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);

      osc.connect(brassFilter);
      brassFilter.connect(gain);
      gain.connect(dest);
      osc.frequency.setValueAtTime(freq, time);
      osc.start(time);
      osc.stop(time + duration + 0.03);
      return;
    } else if (instrument === 'marimba') {
      osc.type = 'sine';
      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(level * 1.15, time + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + Math.min(duration, 0.24));
    } else if (instrument === 'bell') {
      osc.type = 'sine';
      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(level * 0.9, time + 0.015);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration * 1.3);
    } else if (instrument === 'pad') {
      osc.type = 'triangle';
      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(level * 0.85, time + 0.09);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration);
    } else {
      // pluck
      osc.type = 'triangle';
      gain.gain.setValueAtTime(0.001, time);
      gain.gain.linearRampToValueAtTime(level, time + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, time + duration * 0.85);
    }

    osc.frequency.setValueAtTime(freq, time);
    osc.connect(gain);
    gain.connect(dest);
    osc.start(time);
    osc.stop(time + duration + 0.05);
  }

  public getDiagnostics() {
    return {
      zone: this.currentZone,
      track: this.activeTrack?.id ?? null,
      elapsedMs: this.activeTrack ? Date.now() - this.trackStartTimeMs : 0,
      ducked: this.isDucked,
      homeCount: HOME_TRACKS.length,
      categoryCount: CATEGORY_TRACKS.length,
      playingCount: PLAYING_TRACKS.length,
    };
  }
}

export const musicEngine = new MusicEngine();
