import assert from 'node:assert/strict';
import test from 'node:test';
import { catalogEntries } from './catalogEntries';
import songEvidence from './songEvidence.json' with { type: 'json' };
import { songAppleArtwork } from './songAppleArtwork';
import { songPreReleaseLinks, songStreamingLinks } from './songStreamingLinks';

test('all released catalog songs have verified Spotify and Amazon Music links, and pre-release songs have pre-save links', () => {
  const catalogIds = catalogEntries.map((song) => song.id);
  const releasedIds = catalogIds.filter((id) => !(songPreReleaseLinks[id] && !songEvidence[id as keyof typeof songEvidence].apple));
  const preReleaseIds = catalogIds.filter((id) => Boolean(songPreReleaseLinks[id] && !songEvidence[id as keyof typeof songEvidence].apple));
  const linkIds = Object.keys(songStreamingLinks);

  assert.equal(linkIds.length, releasedIds.length);
  assert.deepEqual([...linkIds].sort(), [...releasedIds].sort());

  for (const id of preReleaseIds) {
    const pre = songPreReleaseLinks[id];
    assert.ok(pre && new URL(pre.preSaveUrl).protocol === 'https:', `${id} missing preSaveUrl`);
  }

  for (const id of releasedIds) {
    const entry = songStreamingLinks[id];
    const apple = songAppleArtwork[id];
    assert.ok(entry, `${id} missing streaming entry`);
    assert.ok(apple?.appleUrl.startsWith('https://music.apple.com/'), `${id} invalid Apple Music URL`);
    assert.match(
      entry.spotifyUrl,
      /^https:\/\/open\.spotify\.com\/track\/[A-Za-z0-9]{22}$/,
      `${id} invalid Spotify track URL: ${entry.spotifyUrl}`,
    );
    assert.match(
      entry.amazonUrl,
      /^https:\/\/music\.amazon\.co\.jp\/(?:tracks\/[A-Z0-9]{10}|albums\/[A-Z0-9]{10}\?trackAsin=[A-Z0-9]{10})$/,
      `${id} invalid Amazon Music URL: ${entry.amazonUrl}`,
    );
  }
});
