import assert from 'node:assert/strict';
import { test } from 'node:test';
import { songEvidence } from '../data/fullCatalogSongs';
import pretender from './data/pretender';
import mixedNuts from './data/mixed-nuts';
import { applySongEditorial } from './applySongEditorial';
import { autoSongPage } from './autoSongPage';

test('article sources lead the list and duplicate links retain both descriptions', () => {
  const url = 'https://www.uta-net.com/user/writer/todaysong.html?id=9646';
  const page = applySongEditorial({
    ...pretender,
    sources: [...pretender.sources, { label: '同じ資料', purpose: '別の確認事項', url }],
  });
  const matches = page.sources.filter(source => source.url === url);
  assert.equal(matches.length, 1);
  assert.equal(page.sources[0].url, url);
  assert.match(matches[0].purpose, /別の確認事項/);
  assert.ok(page.sources.some(source => source.evidence === 'apple'));
});

test('replacing the article preserves recording-specific vocal notes', () => {
  const page = applySongEditorial(mixedNuts);
  assert.deepEqual(page.vocalVariants, mixedNuts.vocalVariants);
  assert.equal(page.rangeNote, mixedNuts.rangeNote);
  assert.equal(page.albumTrack, mixedNuts.albumTrack);
  assert.ok(page.overview.length >= 2);
});

test('verified alternate URLs for the same article appear once without losing their purposes', () => {
  const cases = [
    { id: 'nichiyoubi-no-loveletter', label: 'Fanplus Music 2016年ライブレポート', url: 'https://music.fanplus.co.jp/news/20160707916e0854e', purpose: /楢﨑誠.*呼びかけ.*ライブでのメンバー/ },
    { id: 'whats-going-on', label: 'Real Sound 藤原聡×FROGMAN対談', url: 'https://realsound.jp/2016/10/post-9916_2.html', purpose: /楽曲の出発点.*楽曲の背景/ },
  ];
  for (const item of cases) {
    const sources = applySongEditorial(autoSongPage(item.id)).sources.filter(source => source.label === item.label);
    assert.equal(sources.length, 1);
    assert.equal(sources[0].url, item.url);
    assert.match(sources[0].purpose, item.purpose);
  }
});

test('lyric quote songs preserve attribution while editorial songs keep default credit', () => {
  const quoted = applySongEditorial(pretender);
  assert.equal(quoted.feature.kind, 'lyric-quote');
  assert.equal(quoted.feature.text, 'たったひとつ確かなことがあるとするのならば\n「君は綺麗だ」');
  assert.equal(quoted.feature.credit, '— Official髭男dism「Pretender」（作詞：藤原聡）');
  assert.equal(quoted.feature.citeUrl, 'https://www.uta-net.com/song/268710/');

  const mixedQuoted = applySongEditorial(mixedNuts);
  assert.equal(mixedQuoted.feature.kind, 'lyric-quote');
  assert.equal(mixedQuoted.feature.credit, '— Official髭男dism「ミックスナッツ」（作詞：藤原聡）');

  const ladyQuoted = applySongEditorial(autoSongPage('lady-song'));
  assert.equal(ladyQuoted.feature.kind, 'lyric-quote');
  assert.equal(ladyQuoted.feature.text, '僕らはマジックで 記憶を上書きし合った\n「初めて」を独り占めしたくて');
  assert.equal(ladyQuoted.feature.credit, '— Official髭男dism「LADY」（作詞：藤原聡）');

  const autoBase = autoSongPage('lady-song');
  assert.equal(autoBase.feature.credit, '— サウンドの特徴');
});

test('115man-kilo sources deduplicate vocal-range links, drop style summary, consolidate 194 BPM, and keep curated links', () => {
  const page = applySongEditorial(autoSongPage('115man-kilo'));
  const fact = songEvidence['115man-kilo'];
  const resolvedUrls = page.sources.map(source => (source.evidence ? fact[source.evidence] : source.url));

  assert.equal(
    resolvedUrls.filter(url => url === 'https://vocal-range.com/archives/19105698.html').length,
    1,
  );
  assert.equal(
    page.sources.some(source => source.purpose === '曲調の参考'),
    false,
  );
  assert.equal(page.sources[0].label, 'FM福岡 藤原聡インタビュー');
  assert.equal(page.sources[1].label, '歌ネット『エスカパレード』インタビュー');
  assert.equal(
    page.sources.some(source => source.label === '別のテンポ表記' || source.url === 'https://khufrudamonotes.com/officialhigedism-data'),
    false,
  );
  const movieTieUp = page.sources.find(source => source.url === 'https://natalie.mu/music/news/383576');
  assert.ok(movieTieUp);
  assert.equal(movieTieUp.label, 'タイアップ');
});

test('evergreen sources merge shared official news URL without repeating 配信日', async () => {
  const { loadSongEditorial } = await import('./loadSongEditorial');
  const evergreenEditorial = await loadSongEditorial('evergreen');
  assert.ok(evergreenEditorial);
  const { mergeSongEditorial } = await import('./mergeSongEditorial');
  const page = mergeSongEditorial(autoSongPage('evergreen'), evergreenEditorial);
  const officialNews = page.sources.find(source => source.url === 'https://higedan.com/news/detail/101753');
  assert.ok(officialNews);
  assert.equal(
    officialNews.purpose,
    '配信日・MV公開・キャンペーン案内・収録作品・ポケモン30周年『ポケモンとつづく』Pokémon Special Music Video楽曲',
  );
});
