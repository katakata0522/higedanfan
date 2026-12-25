import { Fragment, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, Music2, Play, Type } from 'lucide-react';
import { formatDuration } from '../utils/format';
import { songPagePath } from '../songPages/publishedSongPageIds';
import { getQuoteSizeTier, splitQuoteLinePhrases } from '../songPages/quoteTypography';
import {
  formatChristmasBpm,
  splitChristmasCreditChunks,
  type ChristmasSong,
  type ChristmasSongSource,
} from './christmasSongs';
import './ChristmasSongPage.css';

const base = import.meta.env.BASE_URL;

interface ChristmasSongPageProps {
  song: ChristmasSong;
  onBackToHub: () => void;
  onSelectChristmasSong: (id: string) => void;
  onBackToHome: () => void;
}

export function ChristmasSongPage({
  song,
  onBackToHub,
  onSelectChristmasSong,
  onBackToHome,
}: ChristmasSongPageProps) {
  const [readable, setReadable] = useState(false);
  const [artworkFailed, setArtworkFailed] = useState(false);
  const [isPlayerLoaded, setIsPlayerLoaded] = useState(false);
  const sourcesRef = useRef<HTMLDetailsElement>(null);

  const quoteTier = getQuoteSizeTier(song.feature.text);
  const quoteLines = useMemo(
    () => song.feature.text.split('\n').map(splitQuoteLinePhrases),
    [song.feature.text],
  );
  const creditParts = splitChristmasCreditChunks(song.feature.credit);

  const mergedSources = useMemo<ChristmasSongSource[]>(() => {
    const byUrl = new Map<string, ChristmasSongSource>();
    const add = (label: string, purpose: string, url: string) => {
      const existing = byUrl.get(url);
      if (existing) {
        if (!existing.purpose.includes(purpose)) {
          byUrl.set(url, { ...existing, purpose: `${existing.purpose}・${purpose}` });
        }
        return;
      }
      byUrl.set(url, { label, purpose, url });
    };
    for (const s of song.sources) add(s.label, s.purpose, s.url);
    if (song.rangeSource && song.tempoSource && song.rangeSource.url === song.tempoSource.url) {
      add(song.rangeSource.label, '音域・テンポの参照元', song.rangeSource.url);
    } else {
      if (song.rangeSource) add(song.rangeSource.label, '音域の参照元', song.rangeSource.url);
      if (song.tempoSource) add(song.tempoSource.label, 'テンポの参照元', song.tempoSource.url);
    }
    if (song.feature.citeUrl) {
      const host = (() => {
        try { return new URL(song.feature.citeUrl).hostname; } catch { return ''; }
      })();
      const citeLabel = host.includes('uta-net.com')
        ? `歌ネット「${song.title}」歌詞ページ`
        : host.includes('utaten.com')
          ? `UtaTen「${song.title}」歌詞ページ`
          : host.includes('awa.fm')
            ? `AWA「${song.title}」歌詞・楽曲ページ`
            : `公式リリックビデオ（${song.title}）`;
      add(citeLabel, '歌詞の引用元・作詞クレジット確認', song.feature.citeUrl);
    }
    return [...byUrl.values()];
  }, [song]);

  const tempoDisplay = formatChristmasBpm(song.tempo);

  useEffect(() => {
    setArtworkFailed(false);
    setIsPlayerLoaded(false);
  }, [song.id]);

  return (
    <div className="christmas-song-scope page-main">
      <div className={`sheet-frame${readable ? ' sheet-frame--readable' : ''}`}>
        <div className="sheet-top-bar">
          <button
            type="button"
            className="sheet-top-back"
            onClick={onBackToHub}
          >
            <ArrowLeft size={14} strokeWidth={2.2} aria-hidden="true" />
            <span>提供・共作・コラボ一覧に戻る</span>
          </button>
          <button
            type="button"
            className="sheet-top-readable"
            aria-pressed={readable}
            onClick={() => setReadable(value => !value)}
          >
            <Type size={14} strokeWidth={2.1} aria-hidden="true" />
            <span>{readable ? '標準の文字に戻す' : '大きな文字で読む'}</span>
          </button>
        </div>

        <article className="song-sheet" aria-labelledby="song-title">
          <header className="song-hero">
            <figure className="cover">
              {song.appleArtwork && !artworkFailed ? (
                <img
                  className="cover-art"
                  src={song.appleArtwork.artworkUrl}
                  alt={`「${song.title}」（${song.appleArtwork.albumName}）ジャケット画像`}
                  width={225}
                  height={225}
                  loading="eager"
                  decoding="async"
                  referrerPolicy="no-referrer"
                  onError={() => setArtworkFailed(true)}
                />
              ) : (
                <div
                  className="cover-placeholder cover-placeholder--archive"
                  aria-label={`${song.title} ${song.releaseDate} 発表`}
                >
                  <Music2 size={36} strokeWidth={1.7} aria-hidden="true" />
                  <span className="cover-archive-date">{song.releaseDate.slice(0, 4)}年企画</span>
                  <span className="cover-archive-label">{song.categoryLabel}</span>
                </div>
              )}
              {song.appleArtwork && (
                <figcaption className="cover-caption">
                  <a
                    className="cover-apple-badge"
                    href={song.appleArtwork.appleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Apple Musicで「${song.title}」を聴く`}
                  >
                    <img
                      className="cover-apple-badge-img"
                      src={`${base}badges/listen-on-apple-music-ja.svg`}
                      alt="Apple Musicで聴く"
                      width={140}
                      height={40}
                    />
                  </a>
                </figcaption>
              )}
            </figure>

            <div className="hero-content">
              <h1 id="song-title">{song.title}</h1>
              <p className="recording">
                収録作品：<span>{(() => {
                  const m = song.album.match(/^(.*?)([（(][^（）()]+[）)])$/);
                  if (!m) return `${song.artist}『${song.album}』`;
                  return <>{song.artist}『{m[1]}<span className="inline-block whitespace-nowrap">{m[2]}』</span></>;
                })()}</span>
              </p>

              <dl className="song-facts">
                <div className={song.seconds === null ? 'fact-item fact-item--missing' : 'fact-item'}>
                  <dt>演奏時間</dt>
                  <dd>{formatDuration(song.seconds)}</dd>
                </div>
                <div className={song.tempo === null ? 'fact-item fact-item--missing' : 'fact-item'}>
                  <dt>テンポ</dt>
                  <dd>{tempoDisplay}{song.tempo !== null && <> <small>BPM</small></>}</dd>
                </div>
                <div className={!song.low ? 'fact-item fact-item--missing' : 'fact-item'}>
                  <dt>地声最低</dt>
                  <dd>{song.low ?? '-'}</dd>
                </div>
                <div className={!song.chest ? 'fact-item fact-item--missing' : 'fact-item'}>
                  <dt>地声最高</dt>
                  <dd>{song.chest ?? '-'}</dd>
                </div>
                <div className={song.low && song.chest && song.falsetto ? 'fact-item' : 'fact-item fact-item--missing'}>
                  <dt>裏声最高</dt>
                  <dd>{song.low && song.chest ? (song.falsetto ?? '—') : '-'}</dd>
                </div>
              </dl>
            </div>
          </header>

          <figure className="feature-line feature-line--quote" aria-label="歌詞の引用">
            <blockquote
              className={`feature-phrase feature-phrase--quote${quoteTier !== 'standard' ? ` feature-phrase--quote-${quoteTier}` : ''}`}
              cite={song.feature.citeUrl}
            >
              <span className="feature-quote-body">
                {quoteLines.map((phrases, lineIndex) => (
                  <Fragment key={lineIndex}>
                    {lineIndex > 0 ? '\n' : null}
                    {phrases.map((phrase, phraseIndex) => (
                      <Fragment key={phraseIndex}>
                        {phraseIndex > 0 ? ' ' : null}
                        <span className="feature-quote-phrase">{phrase}</span>
                      </Fragment>
                    ))}
                  </Fragment>
                ))}
              </span>
            </blockquote>
            <figcaption className="feature-credit">
              {creditParts ? (
                <>
                  <span className="feature-credit-chunk">{creditParts[0]}</span>
                  <span className="feature-credit-chunk">{creditParts[1]}</span>
                </>
              ) : (
                song.feature.credit
              )}
            </figcaption>
          </figure>

          <section className="overview" aria-labelledby="overview-title">
            <h2 id="overview-title">この曲について</h2>
            <div className="overview-copy">
              {song.overview.map((paragraph, index) => (
                <p key={index}>{paragraph}</p>
              ))}
              {song.rangeNote && (
                <p className="range-note">{song.rangeNote}</p>
              )}
            </div>
            <p className="overview-sources">
              参考にした資料：{' '}
              {mergedSources.slice(0, 2).map((source, index) => (
                <span key={`${source.label}-${index}`}>
                  {index > 0 && '、'}
                  <a href={source.url} target="_blank" rel="noopener noreferrer">
                    {source.label}
                  </a>
                </span>
              ))}
              {' '}
              <a
                href="#christmas-song-sources"
                onClick={() => {
                  if (sourcesRef.current) sourcesRef.current.open = true;
                }}
              >
                ほかの資料を見る
              </a>
            </p>
          </section>

          <section className="listen-section" aria-labelledby="listen-title">
            <div>
              <h2 id="listen-title">この曲を聴く</h2>
              <p>
                {song.appleArtwork
                  ? '気になったら、実際の楽曲も聴いてみませんか。'
                  : 'この音源は期間限定のCD企画で制作されたため、公式の発表資料から背景を辿れます。'}
              </p>
            </div>

            {song.youtubeVideoId && (
              <>
                {isPlayerLoaded ? (
                  <div className="listen-video-wrap">
                    <iframe
                      className="listen-video-frame"
                      src={`https://www.youtube-nocookie.com/embed/${song.youtubeVideoId}?autoplay=1&playsinline=1`}
                      title={`${song.title}の公式動画`}
                      sandbox="allow-scripts allow-same-origin allow-presentation allow-popups allow-popups-to-escape-sandbox"
                      referrerPolicy="strict-origin-when-cross-origin"
                      allow="autoplay; encrypted-media; picture-in-picture"
                      allowFullScreen
                    />
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => setIsPlayerLoaded(true)}
                    aria-label={`${song.title}の公式動画をこのページで再生`}
                    className="listen-video-card"
                  >
                    <img
                      src={`https://i.ytimg.com/vi/${song.youtubeVideoId}/hqdefault.jpg`}
                      alt=""
                      loading="lazy"
                      referrerPolicy="no-referrer"
                    />
                    <span className="listen-video-play">
                      <Play size={16} aria-hidden="true" />
                      <span>このページで動画を再生</span>
                    </span>
                  </button>
                )}
                {song.youtubeDescription && (
                  <p className="listen-note">{song.youtubeDescription}</p>
                )}
              </>
            )}

            <div className="listen-links">
              {song.appleArtwork ? (
                <>
                  <a
                    href={song.appleArtwork.appleUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    aria-label={`Apple Musicで「${song.title}」を聴く（新しいタブで開く）`}
                  >
                    Apple Music
                  </a>
                  {song.streaming?.spotifyUrl && (
                    <a
                      href={song.streaming.spotifyUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Spotifyで「${song.title}」を聴く（新しいタブで開く）`}
                    >
                      Spotify
                    </a>
                  )}
                  {song.streaming?.amazonUrl && (
                    <a
                      href={song.streaming.amazonUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`Amazon Musicで「${song.title}」を聴く（新しいタブで開く）`}
                    >
                      Amazon Music
                    </a>
                  )}
                </>
              ) : (
                <>
                  {song.sources[0] && (
                    <a
                      href={song.sources[0].url}
                      target="_blank"
                      rel="noopener noreferrer"
                    >
                      {song.sources[0].label}
                    </a>
                  )}
                  {song.youtubeVideoId && (
                    <a
                      href={`https://www.youtube.com/watch?v=${song.youtubeVideoId}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      aria-label={`YouTubeで「${song.title}」を開く（新しいタブで開く）`}
                    >
                      YouTubeで開く
                    </a>
                  )}
                </>
              )}
            </div>

            <p className="listen-note">
              {song.unstreamedNote ?? '※ ジャケット画像および配信情報は Apple Music の公開情報から参照しています。'}
            </p>
          </section>

          {song.related.length > 0 && (
            <section className="related-section" aria-labelledby="related-title">
              <h2 id="related-title">次に聴きたい曲</h2>
              <ul>
                {song.related.map(item => {
                  const catalogPath = item.kind === 'catalog' ? songPagePath(item.id) : null;
                  const href = item.kind === 'christmas'
                    ? `${base}#christmas/songs/${item.id}`
                    : `${base}${catalogPath ?? `songs/${item.id}/`}`;

                  return (
                    <li key={`${item.kind}-${item.id}`}>
                      <a
                        href={href}
                        onClick={event => {
                          if (item.kind === 'christmas') {
                            event.preventDefault();
                            onSelectChristmasSong(item.id);
                          }
                        }}
                      >
                        <span>{item.title}</span>
                        <span aria-hidden="true">→</span>
                      </a>
                      <p>{item.reason}</p>
                    </li>
                  );
                })}
              </ul>
            </section>
          )}

          <details ref={sourcesRef} id="christmas-song-sources" className="sources">
            <summary>
              <strong>データと出典</strong>
              <span>楽曲データ・参考資料を確認する <span aria-hidden="true">▼</span></span>
            </summary>
            <div className="sources-body">
              <dl className="source-facts">
                <div><dt>{song.appleArtwork ? '配信日' : '発表日'}</dt><dd>{song.releaseDate}</dd></div>
                <div><dt>アーティスト</dt><dd>{song.artist}</dd></div>
                <div><dt>収録作品</dt><dd>{song.album}</dd></div>
                <div><dt>参加クレジット</dt><dd>{song.credits}</dd></div>
              </dl>
              <ul className="source-list">
                {mergedSources.map((source, index) => (
                  <li key={`${source.label}-${index}`}>
                    <a href={source.url} target="_blank" rel="noopener noreferrer">
                      {source.label}
                    </a>
                    ：{source.purpose}
                  </li>
                ))}
              </ul>
              {song.tempoNote && <p className="source-caveat">{song.tempoNote}</p>}
              <p className="source-caveat">{song.sourceCaveat}</p>
              {song.tempo !== null && <p className="source-caveat">BPMは資料の小数を四捨五入して表示しています。</p>}
            </div>
          </details>

          <div className="song-actions">
            <button
              type="button"
              className="back-button back-button--primary"
              onClick={onBackToHub}
            >
              提供・共作・コラボ一覧に戻る
            </button>
            <button
              type="button"
              className="back-button"
              onClick={onBackToHome}
            >
              いつものノートへ戻る
            </button>
          </div>
        </article>
      </div>
    </div>
  );
}
