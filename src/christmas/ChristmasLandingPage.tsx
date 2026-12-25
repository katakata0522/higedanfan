import type { CSSProperties } from 'react';
import { ArrowLeft } from 'lucide-react';
import { isPlainLeftClick } from '../config/siteFeatures';

interface ChristmasLandingPageProps {
  onOpenProvidedGuide: () => void;
  onExitChristmas: () => void;
  onReplayChristmasIntro?: () => void;
}

const CHRISTMAS_NOTE_STYLE = {
  '--note-bg': '#eef4ee',
  '--tape-bg': '#e5b8b4',
  '--press-rot': '-0.9deg',
  '--accent': '#8f2d28',
} as CSSProperties;

export function ChristmasLandingPage({
  onOpenProvidedGuide,
  onExitChristmas,
  onReplayChristmasIntro,
}: ChristmasLandingPageProps) {
  return (
    <div className="mx-auto max-w-[960px] px-4 sm:px-6 pt-8 sm:pt-12 pb-16 sm:pb-20">
      <section aria-labelledby="christmas-landing-heading" className="space-y-9 sm:space-y-11">
        <header className="text-center">
          <h1
            id="christmas-landing-heading"
            className="font-note-serif text-[23px] sm:text-[34px] font-medium tracking-[.04em] leading-[1.45] text-[#253331] outline-none"
          >
            聖夜のシークレットノート
          </h1>
          <p className="mt-3 mx-auto max-w-2xl text-[14.5px] sm:text-[17px] font-bold leading-[1.75] text-[#57534E] [word-break:auto-phrase] [text-wrap:pretty]">
            いつものノートのすぐ隣にある、クリスマスだけのもう一冊。
          </p>
        </header>

        <div className="mx-auto max-w-[468px]">
          <article
            className="fusen-card fusen-note-lines has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-offset-2 has-[:focus-visible]:outline-[#253331]"
            style={CHRISTMAS_NOTE_STYLE}
          >
            <a
              href={`${import.meta.env.BASE_URL}#christmas/provided`}
              aria-label="楽曲提供・共作・コラボガイドをひらく"
              onClick={(event) => {
                if (isPlainLeftClick(event)) {
                  event.preventDefault();
                  onOpenProvidedGuide();
                }
              }}
              className="flex flex-1 flex-col justify-between text-inherit no-underline focus-visible:outline-none after:absolute after:inset-0 after:z-[1] after:rounded-[4px] after:content-['']"
            >
              <div className="relative z-[2] pointer-events-none">
                <h2 className="fusen-title">
                  <span className="inline-block whitespace-nowrap">楽曲提供・共作・</span><wbr /><span className="inline-block whitespace-nowrap">コラボガイド</span>
                </h2>
                <p className="fusen-desc">
                  他のアーティストへ届けた歌や、山陰時代の共演作を辿るもう一冊のガイド。
                </p>
              </div>
              <div className="relative z-[2] pointer-events-none mt-1.5 flex items-center justify-end">
                <span
                  className="text-[12px] font-bold tracking-[0.04em]"
                  style={{ color: 'var(--accent)' }}
                >
                  ガイドをひらく →
                </span>
              </div>
            </a>
            <svg
              className="fusen-motif"
              viewBox="0 0 48 48"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden="true"
            >
              <rect x="8" y="22" width="22" height="18" rx="2" />
              <path d="M6 17h26v5H6zM19 17v23" />
              <path d="M19 17c-3-6-9-4-6 0M19 17c3-6 9-4 6 0" />
              <path d="M35 28V11l9-2v17" />
              <circle cx="32.5" cy="28.5" r="2.8" />
              <circle cx="41.5" cy="26.5" r="2.8" />
            </svg>
          </article>
        </div>

        <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
          {onReplayChristmasIntro && (
            <button
              type="button"
              onClick={onReplayChristmasIntro}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#dfd7c7] bg-[#fffdf8] px-3.5 py-1.5 text-xs font-bold text-[#253331] hover:border-[#8f2d28] hover:text-[#8f2d28] transition-colors cursor-pointer whitespace-nowrap"
            >
              クリスマスオープニングを見る
            </button>
          )}
          <button
            type="button"
            onClick={onExitChristmas}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full border border-[#dfd7c7] bg-[#fffdf8] px-3.5 py-1.5 text-xs font-bold text-[#253331] hover:border-[#253331] hover:bg-[#f2ece0] transition-colors cursor-pointer whitespace-nowrap"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            いつものノートへ戻る
          </button>
        </div>
      </section>
    </div>
  );
}
