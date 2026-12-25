import { useEffect, useState } from 'react';
import { ArrowLeft, ChevronRight, Music2 } from 'lucide-react';
import {
  CHRISTMAS_CONTENTS,
  CHRISTMAS_SONGS,
  formatChristmasBpm,
  formatChristmasCardVocalRange,
} from './christmasSongs';

function SongArtworkThumb({ src }: { src?: string }) {
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    setFailed(false);
  }, [src]);

  if (!src || failed) {
    return (
      <div
        aria-hidden="true"
        className="flex h-[52px] w-[52px] shrink-0 items-center justify-center rounded-lg border border-[#e5dccb] bg-[#f4efe4] text-[#68625C] shadow-2xs"
      >
        <Music2 className="h-5 w-5" />
      </div>
    );
  }

  return (
    <img
      src={src}
      alt=""
      width={52}
      height={52}
      loading="lazy"
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setFailed(true)}
      className="h-[52px] w-[52px] shrink-0 rounded-lg border border-[#e5dccb] bg-[#f4efe4] object-cover shadow-2xs"
    />
  );
}

interface ChristmasHubPageProps {
  onSelectSong: (id: string) => void;
  onBackToLanding: () => void;
  onExitChristmas: () => void;
}

export function ChristmasHubPage({
  onSelectSong,
  onBackToLanding,
  onExitChristmas,
}: ChristmasHubPageProps) {
  const firstContent = CHRISTMAS_CONTENTS[0];

  return (
    <section
      id="section-christmas"
      aria-labelledby="christmas-hub-heading"
      className="py-5 sm:py-7"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
        <header className="pb-4 border-b border-[#dfd4c0] flex flex-wrap items-start justify-between gap-3">
          <div className="max-w-2xl">
            <h1
              id="christmas-hub-heading"
              className="font-note-serif text-2xl sm:text-3xl font-medium tracking-[.04em] text-[#253331] outline-none"
            >
              {firstContent.title === '楽曲提供・共作・コラボガイド' ? (
                <>
                  <span className="inline-block whitespace-nowrap">楽曲提供・共作・</span><wbr /><span className="inline-block whitespace-nowrap">コラボガイド</span>
                </>
              ) : (
                firstContent.title
              )}
            </h1>
            <p className="mt-2 text-sm leading-relaxed text-[#57534E]">
              {firstContent.description}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={onBackToLanding}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#dfd7c7] bg-[#fffdf8] px-3.5 py-1.5 text-xs font-bold text-[#253331] hover:border-[#8f2d28] hover:text-[#8f2d28] transition-colors cursor-pointer whitespace-nowrap"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              聖夜のトップへ戻る
            </button>
            <button
              type="button"
              onClick={onExitChristmas}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#dfd7c7] bg-[#fffdf8] px-3.5 py-1.5 text-xs font-bold text-[#253331] hover:border-[#253331] hover:bg-[#f2ece0] transition-colors cursor-pointer whitespace-nowrap"
            >
              いつものノートへ戻る
            </button>
          </div>
        </header>

        <div className="mt-5 grid grid-cols-1 md:grid-cols-[repeat(2,minmax(0,1fr))] lg:grid-cols-[repeat(3,minmax(0,1fr))] gap-4">
          {CHRISTMAS_SONGS.map(song => {
            const range = formatChristmasCardVocalRange(song);
            const bpm = formatChristmasBpm(song.tempo);
            return (
              <article
                key={song.id}
                className="min-w-0 flex flex-col justify-between notebook-paper rounded-xl p-4 sm:p-5 transition-all hover:-translate-y-0.5 hover:border-[#253331]/40"
              >
                <div>
                  <a
                    href={`${import.meta.env.BASE_URL}#christmas/songs/${song.id}`}
                    aria-label={`${song.title}：曲のページを見る`}
                    onClick={event => {
                      event.preventDefault();
                      onSelectSong(song.id);
                    }}
                    className="group flex min-h-[52px] items-start gap-3 rounded-lg text-inherit no-underline"
                  >
                    <SongArtworkThumb src={song.appleArtwork?.artworkUrl} />
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center justify-between gap-x-2 text-xs text-[#57534E]">
                        <span className="min-w-0 wrap-anywhere">{song.artist}</span>
                        <span>{song.appleArtwork ? '配信日' : '企画発表'} {song.releaseDate}</span>
                      </div>
                      <h2 className="mt-1 font-note-serif text-lg text-[#253331] wrap-anywhere group-hover:underline">
                        {song.title}
                        <ChevronRight
                          aria-hidden="true"
                          className="ml-1 inline-block h-4 w-4 align-middle text-[#756c60]"
                        />
                      </h2>
                    </div>
                  </a>

                  <dl className="mt-3 grid grid-cols-2 gap-x-3 gap-y-2 rounded-lg border border-[#ebe2d2] bg-[#faf6eb] px-3 py-2.5 text-sm tabular-nums">
                    <div>
                      <dt className="text-xs text-[#57534E]">地声最低</dt>
                      <dd className={range.lowestNote === '-' ? 'text-[#68625C]' : 'text-[#253331]'}>
                        {range.lowestNote}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#57534E]">地声最高</dt>
                      <dd className={range.highestChestNote === '-' ? 'text-[#68625C]' : 'text-[#253331]'}>
                        {range.highestChestNote}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#57534E]">裏声最高</dt>
                      <dd className={range.highestFalsettoNote === '—' || range.highestFalsettoNote === '-' ? 'text-[#68625C]' : 'text-[#253331]'}>
                        {range.highestFalsettoNote}
                      </dd>
                    </div>
                    <div>
                      <dt className="text-xs text-[#57534E]">テンポ</dt>
                      <dd className={bpm === '-' ? 'text-[#68625C]' : 'text-[#253331]'}>
                        {bpm}{bpm !== '-' && ' BPM'}
                      </dd>
                    </div>
                  </dl>
                </div>

                <footer className="mt-3 flex items-center justify-between gap-2 border-t border-[#ece3d2] pt-3">
                  <a
                    href={`${import.meta.env.BASE_URL}#christmas/songs/${song.id}`}
                    onClick={event => {
                      event.preventDefault();
                      onSelectSong(song.id);
                    }}
                    className="inline-flex min-h-[34px] items-center gap-1 rounded-full border border-[#dfd7c7] bg-[#fffdf8] px-3 py-1.5 text-xs font-bold text-[#253331] whitespace-nowrap shrink-0 hover:border-[#253331] hover:bg-[#f2ece0] transition-colors no-underline"
                  >
                    解説を見る<span className="sr-only">（{song.title}）</span>
                  </a>
                </footer>
              </article>
            );
          })}
        </div>

        <aside
          aria-label="山根万理奈さんとの共演について"
          className="mt-6 notebook-paper rounded-xl p-4 sm:p-5 text-[13px] leading-relaxed text-[#57534E]"
        >
          <p className="font-note-serif text-sm font-bold text-[#253331]">
            山陰時代の両A面シングル『恋の最chu! / 不器用な二人で』（2015年）
          </p>
          <p className="mt-1.5">
            島根県松江市出身のシンガーソングライター・山根万理奈さんと、全国デビュー盤『ラブとピースは君の中』より約2か月早く世に出たコラボレーション作品。山根さん作詞・作曲の「恋の最chu !」と、藤原聡さん作詞・作曲の「不器用な二人で」の両曲とも、Official髭男dismが編曲・演奏を務めています。
          </p>
        </aside>
      </div>
    </section>
  );
}
