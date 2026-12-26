import assert from 'node:assert/strict';
import { test } from 'node:test';
import { pitchNumber, VERIFIED_SONG_IDS } from '../data/fullCatalogSongs';
import {
  CHRISTMAS_SONG_BY_ID,
  CHRISTMAS_SONGS,
  filterChristmasSongs,
  formatChristmasCardVocalRange,
  splitChristmasCreditChunks,
} from './christmasSongs';

test('christmas songs catalog contains 11 unique songs with valid categories and HTTPS sources', () => {
  assert.equal(CHRISTMAS_SONGS.length, 11);
  assert.equal(CHRISTMAS_SONG_BY_ID.size, 11);
  assert.equal(filterChristmasSongs(CHRISTMAS_SONGS, 'all').length, 11);
  assert.equal(filterChristmasSongs(CHRISTMAS_SONGS, 'provided').length, 4);
  assert.equal(filterChristmasSongs(CHRISTMAS_SONGS, 'collaboration').length, 5);
  assert.equal(filterChristmasSongs(CHRISTMAS_SONGS, 'yamane').length, 2);

  for (const song of CHRISTMAS_SONGS) {
    assert.ok(/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(song.id), `invalid id: ${song.id}`);
    assert.ok(song.feature.text.trim().length > 0, `${song.id}: feature.text required`);
    assert.ok(song.feature.credit.trim().length > 0, `${song.id}: feature.credit required`);
    assert.equal(song.feature.kind, 'lyric-quote', `${song.id}: feature.kind must be lyric-quote`);
    assert.equal(new URL(song.feature.citeUrl).protocol, 'https:', `${song.id}: non-HTTPS citeUrl`);
    assert.ok(splitChristmasCreditChunks(song.feature.credit), `${song.id}: credit should split into 2 chunks`);
    assert.ok(song.overview.length >= 3, `${song.id}: at least 3 overview paragraphs required`);
    assert.ok(song.sources.length >= 2, `${song.id}: at least 2 sources required`);

    for (const source of song.sources) {
      const parsed = new URL(source.url);
      assert.equal(parsed.protocol, 'https:', `${song.id}: non-HTTPS source URL ${source.url}`);
      assert.ok(!parsed.hostname.includes('vertexaisearch'), `${song.id}: redirect URL forbidden`);
    }

    if (song.appleArtwork) {
      assert.equal(new URL(song.appleArtwork.artworkUrl).protocol, 'https:');
      assert.equal(new URL(song.appleArtwork.appleUrl).protocol, 'https:');
    }

    if (song.streaming?.spotifyUrl) {
      const parsed = new URL(song.streaming.spotifyUrl);
      assert.equal(parsed.protocol, 'https:', `${song.id}: non-HTTPS spotifyUrl`);
      assert.ok(
        song.streaming.spotifyUrl.startsWith('https://open.spotify.com/track/'),
        `${song.id}: invalid Spotify track URL ${song.streaming.spotifyUrl}`,
      );
    }

    if (song.streaming?.amazonUrl) {
      const parsed = new URL(song.streaming.amazonUrl);
      assert.equal(parsed.protocol, 'https:', `${song.id}: non-HTTPS amazonUrl`);
      assert.ok(
        song.streaming.amazonUrl.startsWith('https://music.amazon.co.jp/'),
        `${song.id}: invalid Amazon Music JP URL ${song.streaming.amazonUrl}`,
      );
    }
  }

  assert.ok(
    CHRISTMAS_SONGS.filter((song) => song.streaming?.spotifyUrl).length >= 7,
    'expected at least 7 verified Spotify links',
  );
  assert.ok(
    CHRISTMAS_SONGS.filter((song) => song.streaming?.amazonUrl).length >= 9,
    'expected at least 9 verified Amazon Music JP links',
  );
  const melonSoda = CHRISTMAS_SONG_BY_ID.get('melon-soda')!;
  assert.equal(melonSoda.appleArtwork?.trackId, '1552197076');
  assert.equal(melonSoda.streaming?.spotifyUrl, 'https://open.spotify.com/track/4smrXa6Y2i4XhRrF763WWM');
  assert.equal(melonSoda.streaming?.amazonUrl, 'https://music.amazon.co.jp/albums/B08VWHRH7W');
});

test('christmas song copy matches 91-song editorial tone guidelines', () => {
  for (const song of CHRISTMAS_SONGS) {
    for (const paragraph of song.overview) {
      assert.doesNotMatch(paragraph, /(?<![んン])だ。/, `${song.id}: avoid sentence-ending 「だ。」 in editorial prose`);
      assert.doesNotMatch(paragraph, /する事|する為|して下さい/, `${song.id}: use hiragana for auxiliary words`);
      assert.doesNotMatch(paragraph, /絶対|必ず|100%/, `${song.id}: avoid overly absolute claims`);
    }
  }
});

test('all related links resolve to existing christmas or 91-song catalog entries', () => {
  for (const song of CHRISTMAS_SONGS) {
    for (const rel of song.related) {
      assert.ok(!rel.reason.endsWith('。'), `${song.id}: related reason should match main-site noun-ending style without trailing 「。」`);
      if (rel.kind === 'christmas') {
        assert.ok(CHRISTMAS_SONG_BY_ID.has(rel.id), `${song.id}: missing related christmas song ${rel.id}`);
      } else {
        assert.ok(VERIFIED_SONG_IDS.has(rel.id), `${song.id}: missing related catalog song ${rel.id}`);
      }
    }
  }
});

test('vocal range and BPM fields are valid and sourced with HTTPS URLs', () => {
  let songsWithRange = 0;
  for (const song of CHRISTMAS_SONGS) {
    for (const note of [song.low, song.chest, song.falsetto]) {
      if (note !== null) {
        assert.ok(Number.isFinite(pitchNumber(note)), `${song.id}: invalid pitch ${note}`);
      }
    }
    assert.ok(song.tempo !== null && Number.isFinite(song.tempo) && song.tempo > 0, `${song.id}: missing or invalid tempo`);
    assert.ok(song.tempoSource, `${song.id}: missing tempoSource`);
    assert.equal(new URL(song.tempoSource.url).protocol, 'https:');
    if (song.low !== null || song.chest !== null) {
      assert.ok(song.low !== null && song.chest !== null, `${song.id}: low and chest must both be set`);
      assert.ok(song.rangeSource, `${song.id}: missing rangeSource`);
      assert.equal(new URL(song.rangeSource.url).protocol, 'https:');
      songsWithRange += 1;
    }
  }
  assert.equal(songsWithRange, 10, 'expected 10 songs with vocal range data');

  assert.deepEqual(
    formatChristmasCardVocalRange(CHRISTMAS_SONG_BY_ID.get('fake-me-fake-me-out')!),
    { lowestNote: 'mid1D (D3)', highestChestNote: 'hiB (B4)', highestFalsettoNote: 'hiD (D5)' },
  );
  assert.deepEqual(
    formatChristmasCardVocalRange(CHRISTMAS_SONG_BY_ID.get('rooftops')!),
    { lowestNote: 'mid1F (F3)', highestChestNote: 'hiA# (A#4)', highestFalsettoNote: '—' },
  );
  assert.deepEqual(
    formatChristmasCardVocalRange(CHRISTMAS_SONG_BY_ID.get('koi-no-saichu')!),
    { lowestNote: 'mid2B (B3)', highestChestNote: 'hiD (D5)', highestFalsettoNote: 'hiE (E5)' },
  );
  assert.deepEqual(
    formatChristmasCardVocalRange(CHRISTMAS_SONG_BY_ID.get('melon-soda')!),
    { lowestNote: 'mid2A (A3)', highestChestNote: 'hiD# (D#5)', highestFalsettoNote: '—' },
  );
  const everyday = CHRISTMAS_SONG_BY_ID.get('everyday')!;
  assert.deepEqual(
    formatChristmasCardVocalRange(everyday),
    { lowestNote: 'mid1A (A2)', highestChestNote: 'hiA (A4)', highestFalsettoNote: 'hihiA (A5)' },
  );
  assert.equal(everyday.rangeNote, '地声の音域はDAMの原曲キーでの音域表示をもとにした確認値です。裏声最高音hihiAはフェイク部分で登場します。');
  assert.equal(everyday.rangeSource?.url, 'https://www.clubdam.com/tips/tips2403_3.html');
});
