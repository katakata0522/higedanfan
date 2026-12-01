import type { SongItem, VocalRangeInfo } from './higedanData';
import { catalogEntries } from './catalogEntries';
import { songTieUps } from './songTieUps';
import records from './songEvidence.json';

export const songEvidence = records;

const pitchBases: Record<string, number> = { low: 33, mid1: 45, mid2: 57, hi: 69, hihi: 81 };
const noteOffsets: Record<string, number> = { A: 0, B: 2, C: 3, D: 5, E: 7, F: 8, G: 10 };
const noteNames = ['C', 'C#', 'D', 'D#', 'E', 'F', 'F#', 'G', 'G#', 'A', 'A#', 'B'];

export function pitchNumber(note: string): number {
  const match = /^(low|mid1|mid2|hi|hihi)([A-G])(#?)$/.exec(note);
  if (!match) throw new Error('Invalid pitch: ' + note);
  return pitchBases[match[1]] + noteOffsets[match[2]] + Number(Boolean(match[3]));
}

export function formatMidiPitch(midi: number): string {
  const band =
    midi >= 81 ? 'hihi' : midi >= 69 ? 'hi' : midi >= 57 ? 'mid2' : midi >= 45 ? 'mid1' : 'low';
  const offset = (midi - pitchBases[band]) % 12;
  const noteName = noteNames[midi % 12];
  const octave = Math.floor(midi / 12) - 1;
  const baseLetters: Record<number, string> = {
    0: 'A', 1: 'A#', 2: 'B', 3: 'C', 4: 'C#', 5: 'D',
    6: 'D#', 7: 'E', 8: 'F', 9: 'F#', 10: 'G', 11: 'G#',
  };
  return `${band}${baseLetters[offset] ?? noteName} (${noteName}${octave})`;
}

export function formatShortMidiPitch(midi: number): string {
  const band =
    midi >= 81 ? 'hihi' : midi >= 69 ? 'hi' : midi >= 57 ? 'mid2' : midi >= 45 ? 'mid1' : 'low';
  const offset = (midi - pitchBases[band]) % 12;
  const baseLetters: Record<number, string> = {
    0: 'A', 1: 'A#', 2: 'B', 3: 'C', 4: 'C#', 5: 'D',
    6: 'D#', 7: 'E', 8: 'F', 9: 'F#', 10: 'G', 11: 'G#',
  };
  return `${band}${baseLetters[offset] ?? ''}`;
}

function displayPitch(note: string | null, missingSymbol = '—'): string {
  if (!note) return missingSymbol;
  const midi = pitchNumber(note);
  return note + ' (' + noteNames[midi % 12] + (Math.floor(midi / 12) - 1) + ')';
}

function vocalRange(fact: { low: string | null; chest: string | null; falsetto: string | null }): VocalRangeInfo {
  if (!fact.low || !fact.chest) {
    return {
      lowestNote: '-',
      highestChestNote: '-',
      highestFalsettoNote: '-',
      chestSemitoneScore: null,
      rangeSpanSemitones: null,
      lowNoteSection: '',
      highNoteSection: '',
      singingAdvice: '',
    };
  }
  const chest = pitchNumber(fact.chest);
  const high = fact.falsetto ? Math.max(chest, pitchNumber(fact.falsetto)) : chest;
  return {
    lowestNote: displayPitch(fact.low),
    highestChestNote: displayPitch(fact.chest),
    highestFalsettoNote: displayPitch(fact.falsetto, '—'),
    chestSemitoneScore: chest,
    rangeSpanSemitones: high - pitchNumber(fact.low),
    lowNoteSection: '',
    highNoteSection: '',
    singingAdvice: '',
  };
}

export const verifiedSongs: SongItem[] = catalogEntries.map(entry => {
  const fact = records[entry.id];
  const tieUps = songTieUps[entry.id] ?? [];
  const isUnreleased = fact.seconds === null || !fact.apple;
  return {
    ...entry,
    tieUps,
    tieUp: tieUps.map(item => item.text).join(' ／ '),
    trackNumber: entry.album.startsWith('Single /') ? undefined : entry.trackNumber,
    englishSub: fact.album,
    releaseDate: fact.release,
    durationSec: fact.seconds,
    bpm: fact.tempo,
    isUnreleased,
    musicalHighlight: fact.style ?? '-',
    linerNotes: fact.style ?? '-',
    iconicLyricQuote: '',
    lyricAnalysis: '',
    liveArrangementNote: '',
    keyChanges: null,
    vocalRange: vocalRange(fact),
    votes: { overall: 0, lyric: 0, live: 0, hiddenGem: 0 },
  };
});

export const VERIFIED_SONG_BY_ID: ReadonlyMap<string, SongItem> = new Map(
  verifiedSongs.map(song => [song.id, song]),
);

export const VERIFIED_SONG_IDS: ReadonlySet<string> = new Set(VERIFIED_SONG_BY_ID.keys());
