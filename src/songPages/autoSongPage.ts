import { catalogEntries } from '../data/catalogEntries';
import { songEvidence } from '../data/fullCatalogSongs';
import { songTieUps } from '../data/songTieUps';
import type { EditorialSongPageData } from './EditorialSongPageData';

// 個別に取材・執筆したページ以外は、確認済みの台帳だけから共通紙面を組み立てる。
// 歌詞、曲の意味、演奏の印象を自動的に推測しない。
export function autoSongPage(id: string): EditorialSongPageData {
  const song = catalogEntries.find(entry => entry.id === id);
  const fact = songEvidence[id as keyof typeof songEvidence];
  if (!song || !fact) throw new Error(`楽曲データが見つかりません: ${id}`);

  const [year, month, day] = fact.release.split('.');
  const release = `${year}年${Number(month)}月${Number(day)}日`;
  const tieUps = songTieUps[song.id] ?? [];
  const isUnreleased = !fact.apple;
  const overview = [
    id === 'anarchy-song'
      ? `『${fact.album}』に収録された「${fact.recording}」は${release}に配信されています。`
      : isUnreleased
        ? `「${fact.recording}」は${release}に配信予定の楽曲です。`
        : `「${fact.recording}」は${release}に配信されました。このページでは『${fact.album}』に収録された音源を紹介します。`,
    ...tieUps.map(item => {
      if (id === 'anarchy-song') {
        return `${item.text.replace('（シングル版）', '')}に起用されたのはシングル版です。このページで扱うアルバム収録版とは別の録音です。`;
      }
      if (id === 'last-song') {
        return `RAG Musicの楽曲解説では、${item.text.replace('（RAG Musicの楽曲解説による）', '')}と紹介されています。`;
      }
      return `${item.text}として発表されています。`;
    }),
  ];

  return {
    id,
    artwork: { theme: song.jacketImage, alt: `${fact.recording}をイメージしたアート` },
    feature: { text: fact.style ?? '-', credit: isUnreleased ? '— 配信予定' : '— サウンドの特徴' },
    overview,
    albumTrack: song.album.startsWith('Single /') ? undefined : song.trackNumber,
    sources: [
      { label: '公式作品情報', purpose: '配信日・収録作品', evidence: 'cdSource' },
      ...(fact.apple ? [{ label: 'Apple Music 配信ページ', purpose: '演奏時間', evidence: 'apple' as const }] : []),
      ...(fact.styleSource && fact.style ? [{ label: '曲調の参考資料', purpose: '曲調の参考', evidence: 'styleSource' as const }] : []),
      ...(fact.rangeSource ? [{ label: '歌の音域の参考資料', purpose: '地声・裏声の音域', evidence: 'rangeSource' as const }] : []),
      ...(fact.tempoSource ? [{ label: 'テンポの参考資料', purpose: 'BPM', evidence: 'tempoSource' as const }] : []),
      ...(id === '115man-kilo' ? [
        { label: 'コード譜のテンポ表記', purpose: '約97 BPM', url: 'https://ja.chordwiki.org/wiki/115%E4%B8%87%E3%82%AD%E3%83%AD%E3%81%AE%E3%83%95%E3%82%A3%E3%83%AB%E3%83%A0' },
      ] : []),
      ...tieUps.map(item => ({ label: id === 'last-song' ? 'タイアップの参考記事' : 'タイアップ', purpose: item.text, url: item.source })),
    ],
    sourceCaveat: id === '115man-kilo'
      ? 'テンポは四分音符を約97 BPMとするドラム譜・コード譜に合わせています（公式の指定テンポではありません）。音域も調査データによって異なる場合があります。'
      : isUnreleased
        ? '公開済みの公式案内にもとづく情報を掲載しています。演奏時間・音域・テンポは配信公開後に確認・追記していきます。'
        : '曲調は参考資料からの要約です。音域とテンポは調査・計測方法で表記が異なる場合があります。',
  };
}
