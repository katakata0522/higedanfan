import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { IntroEntranceMode } from './christmasMode';
import './ChristmasKurunIntroOverlay.css';

const XMAS_INTRO_TOTAL_MS = 5400;
const XMAS_INTRO_LEAVE_MS = 1000;
const XMAS_INTRO_STATIC_MS = 1100;
const XMAS_ENTER_BLOOM_SWAP_MS = 430;
const XMAS_ENTER_BLOOM_PLAY_MS = 540;

interface ChristmasKurunIntroOverlayProps {
  isOpen: boolean;
  replayToken: number;
  entranceMode?: IntroEntranceMode;
  onVeilCovered?: () => void;
  onClose: () => void;
}

type IntroPhase = 'idle' | 'entering' | 'playing' | 'static' | 'leaving';

/** 聖夜のシークレットノート：絵本風クレヨン「ひげくるん」クリスマスオープニング */
export function ChristmasKurunIntroOverlay({
  isOpen,
  replayToken,
  entranceMode = 'bloom',
  onVeilCovered,
  onClose,
}: ChristmasKurunIntroOverlayProps) {
  const [phase, setPhase] = useState<IntroPhase>('idle');
  const overlayRef = useRef<HTMLDivElement>(null);
  const skipBtnRef = useRef<HTMLButtonElement>(null);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const wasOpenRef = useRef(false);
  const timersRef = useRef<Set<number>>(new Set());
  const rafRef = useRef<number | null>(null);
  const isClosingRef = useRef(false);
  const hasNotifiedVeilCoveredRef = useRef(false);
  const onCloseRef = useRef(onClose);
  const onVeilCoveredRef = useRef(onVeilCovered);
  onCloseRef.current = onClose;
  onVeilCoveredRef.current = onVeilCovered;

  const notifyVeilCovered = useCallback(() => {
    if (hasNotifiedVeilCoveredRef.current) return;
    hasNotifiedVeilCoveredRef.current = true;
    onVeilCoveredRef.current?.();
  }, []);

  const clearScheduledWork = useCallback(() => {
    timersRef.current.forEach((id) => window.clearTimeout(id));
    timersRef.current.clear();
    if (rafRef.current !== null) {
      window.cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
  }, []);

  const scheduleTimer = useCallback((fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timersRef.current.delete(id);
      fn();
    }, ms);
    timersRef.current.add(id);
    return id;
  }, []);

  const startLeaving = useCallback(() => {
    if (isClosingRef.current) return;
    isClosingRef.current = true;
    clearScheduledWork();
    document.body.classList.remove('xmas-kurun-intro-active');
    setPhase('leaving');
    scheduleTimer(() => {
      onCloseRef.current();
    }, XMAS_INTRO_LEAVE_MS);
  }, [clearScheduledWork, scheduleTimer]);

  const skipIntro = useCallback(() => {
    clearScheduledWork();
    isClosingRef.current = true;
    notifyVeilCovered();
    document.body.classList.remove('xmas-kurun-intro-active');
    onCloseRef.current();
  }, [clearScheduledWork, notifyVeilCovered]);

  useLayoutEffect(() => {
    if (!isOpen) {
      clearScheduledWork();
      hasNotifiedVeilCoveredRef.current = false;
      document.body.classList.remove('xmas-kurun-intro-active');
      setPhase('idle');
      return;
    }

    clearScheduledWork();
    isClosingRef.current = false;
    hasNotifiedVeilCoveredRef.current = false;
    document.body.classList.add('xmas-kurun-intro-active');

    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false;
    if (reducedMotion) {
      notifyVeilCovered();
      setPhase('static');
      scheduleTimer(startLeaving, XMAS_INTRO_STATIC_MS);
      return () => {
        clearScheduledWork();
        document.body.classList.remove('xmas-kurun-intro-active');
      };
    }

    if (entranceMode === 'bloom') {
      setPhase('entering');
      scheduleTimer(notifyVeilCovered, XMAS_ENTER_BLOOM_SWAP_MS);
      scheduleTimer(() => {
        setPhase('playing');
      }, XMAS_ENTER_BLOOM_PLAY_MS);
      scheduleTimer(startLeaving, XMAS_ENTER_BLOOM_PLAY_MS + XMAS_INTRO_TOTAL_MS);
      return () => {
        clearScheduledWork();
        document.body.classList.remove('xmas-kurun-intro-active');
      };
    }

    notifyVeilCovered();
    setPhase('idle');
    rafRef.current = window.requestAnimationFrame(() => {
      rafRef.current = null;
      setPhase('playing');
    });

    scheduleTimer(startLeaving, XMAS_INTRO_TOTAL_MS);

    return () => {
      clearScheduledWork();
      document.body.classList.remove('xmas-kurun-intro-active');
    };
  }, [clearScheduledWork, entranceMode, isOpen, notifyVeilCovered, replayToken, scheduleTimer, startLeaving]);

  useEffect(() => {
    if (isOpen && !wasOpenRef.current) {
      previousFocusRef.current = document.activeElement instanceof HTMLElement ? document.activeElement : null;
      skipBtnRef.current?.focus({ preventScroll: true });
    } else if (!isOpen && wasOpenRef.current) {
      const prev = previousFocusRef.current;
      previousFocusRef.current = null;
      if (prev && prev.isConnected && prev !== document.body && getComputedStyle(prev).visibility !== 'hidden') {
        prev.focus({ preventScroll: true });
      }
    }
    wasOpenRef.current = isOpen;
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        skipIntro();
      } else if (e.key === 'Tab') {
        e.preventDefault();
        skipBtnRef.current?.focus({ preventScroll: true });
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, skipIntro]);

  if (!isOpen) return null;

  const phaseClass =
    phase === 'entering'
      ? 'is-entering'
      : phase === 'playing'
        ? 'is-playing'
        : phase === 'static'
          ? 'is-static'
          : phase === 'leaving'
            ? 'is-leaving'
            : 'is-idle';

  const entranceClass = entranceMode === 'bloom' ? 'entrance-bloom' : '';

  return (
    <div
      id="xmas-kurun-intro-overlay"
      ref={overlayRef}
      onClick={skipIntro}
      className={`xmas-kurun-intro xmas-kurun-paper-grain ${entranceClass} ${phaseClass}`.replace(/\s+/g, ' ').trim()}
      role="dialog"
      aria-modal="true"
      aria-label="聖夜のシークレットノート オープニング演出"
    >
      {/* そっと舞う紙粉の雪 */}
      <div className="xmas-kurun-snow" aria-hidden="true">
        <span className="xmas-snow-speck xmas-snow-speck--1" />
        <span className="xmas-snow-speck xmas-snow-speck--2" />
        <span className="xmas-snow-speck xmas-snow-speck--3" />
        <span className="xmas-snow-speck xmas-snow-speck--4" />
        <span className="xmas-snow-speck xmas-snow-speck--5" />
      </div>

      <button
        id="xmas-kurun-skip-btn"
        ref={skipBtnRef}
        className="xmas-kurun-skip"
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          skipIntro();
        }}
      >
        スキップする
      </button>

      {/* 4隅の絵本風クレヨン・クリスマスモチーフ */}
      {/* 左上：六花の雪結晶 */}
      <svg className="xmas-kurun-doodle xmas-kurun-snowflake" viewBox="0 0 76 76" aria-hidden="true">
        <g filter="url(#xmas-kurun-crayon-ink)" strokeLinecap="round" strokeLinejoin="round">
          <circle cx="38" cy="38" r="22" fill="rgba(126,162,186,.10)" stroke="none" />
          <circle cx="38" cy="38" r="10.5" fill="rgba(255,253,248,.65)" stroke="#7b9eb5" strokeWidth="1.2" opacity=".75" />
          <g fill="none" stroke="#668aa3">
            <path strokeWidth="2.1" d="M38 8 L38 68 M12 23 L64 53 M64 23 L12 53" />
            <path strokeWidth="1.7" d="M31.5 14 L38 20.5 L44.5 14 M31.5 62 L38 55.5 L44.5 62" />
            <path strokeWidth="1.7" d="M18.2 19.8 L22.2 28.8 L13.4 29.8 M57.8 56.2 L53.8 47.2 L62.6 46.2" />
            <path strokeWidth="1.7" d="M62.6 29.8 L53.8 28.8 L57.8 19.8 M13.4 46.2 L22.2 47.2 L18.2 56.2" />
            <path strokeWidth="1.45" d="M38 26.8 L47.7 32.4 L47.7 43.6 L38 49.2 L28.3 43.6 L28.3 32.4 Z" />
          </g>
          <path fill="rgba(255,253,248,.90)" stroke="#668aa3" strokeWidth="1.3" d="M38 5.2 L40.4 8 L38 10.8 L35.6 8 Z M38 65.2 L40.4 68 L38 70.8 L35.6 68 Z" />
          <circle cx="14" cy="14" r="1.9" fill="#89a9bf" opacity=".72" />
          <circle cx="62" cy="15" r="1.5" fill="#c89f54" opacity=".68" />
          <circle cx="64" cy="60" r="2.0" fill="#89a9bf" opacity=".64" />
          <circle cx="15" cy="62" r="1.4" fill="#89a9bf" opacity=".58" />
          <circle cx="38" cy="38" r="2.5" fill="#fffdf8" stroke="#668aa3" strokeWidth="1.3" />
        </g>
      </svg>

      {/* 右上：雪をまとったもみの木 */}
      <svg className="xmas-kurun-doodle xmas-kurun-tree" viewBox="0 0 96 116" aria-hidden="true">
        <g filter="url(#xmas-kurun-crayon-ink)" strokeLinecap="round" strokeLinejoin="round">
          <ellipse cx="48" cy="103" rx="22" ry="5.5" fill="rgba(92,77,58,.15)" stroke="none" />
          {/* 鉢と幹 */}
          <path fill="rgba(164,116,79,.36)" stroke="#7a5438" strokeWidth="1.9" d="M36 86 L39 102 Q48 105 57 102 L60 86 Z" />
          <rect x="33.5" y="83" width="29" height="6.2" rx="2.4" fill="rgba(182,130,90,.42)" stroke="#7a5438" strokeWidth="1.8" />
          <path fill="rgba(116,84,56,.48)" stroke="#63452c" strokeWidth="1.7" d="M43 74 V83 H53 V74" />
          {/* もみの木3段 */}
          <path fill="rgba(43,82,66,.26)" stroke="#26473a" strokeWidth="2.1" d="M48 48 C34 62, 22 68, 16 77 C27 79.5, 36 78, 48 80 C60 78, 69 79.5, 80 77 C74 68, 62 62, 48 48 Z" />
          <path fill="rgba(34,68,54,.18)" stroke="none" d="M48 51 C56 62, 66 68, 76 76 C68 78.5, 58 77.5, 48 79 Z" />
          <path fill="rgba(47,89,71,.30)" stroke="#26473a" strokeWidth="2.1" d="M48 33 C37 46, 27 52, 22 59 C32 61.5, 40 60, 48 61.5 C56 60, 64 61.5, 74 59 C69 52, 59 46, 48 33 Z" />
          <path fill="rgba(34,68,54,.18)" stroke="none" d="M48 36 C55 46, 63 51, 71 58 C64 60, 56 59.5, 48 61 Z" />
          <path fill="rgba(54,99,79,.33)" stroke="#26473a" strokeWidth="2.1" d="M48 20 C40 31, 33 36, 29 42 C36 44.2, 42 43, 48 44.2 C54 43, 60 44.2, 67 42 C63 36, 56 31, 48 20 Z" />
          {/* 枝先の雪 */}
          <path fill="none" stroke="rgba(255,253,248,.92)" strokeWidth="2.8" d="M31 41.2 Q36 42.6 41 41.5 M24 58 Q30 59.6 35 58.6 M19 75.8 Q26 77.6 33 76.2" />
          {/* ゴールデンガーランド */}
          <path fill="none" stroke="#c89f54" strokeWidth="1.6" strokeDasharray="1.5 3.6" d="M36 46 Q48 54 62 49 M28 63 Q48 73 70 65" />
          {/* オーナメント（ハイライト付き） */}
          <circle cx="42" cy="39" r="2.7" fill="#b5382e" stroke="#852620" strokeWidth="1" />
          <circle cx="41.2" cy="38.2" r="0.8" fill="#fffdf8" />
          <circle cx="55" cy="54" r="3.1" fill="#c89f54" stroke="#96722d" strokeWidth="1" />
          <circle cx="54" cy="53" r="0.9" fill="#fffdf8" />
          <circle cx="35" cy="57" r="2.7" fill="#fffdf8" stroke="#c8b89b" strokeWidth="1" />
          <circle cx="31" cy="72" r="3.2" fill="#b5382e" stroke="#852620" strokeWidth="1" />
          <circle cx="30" cy="71" r="0.9" fill="#fffdf8" />
          <circle cx="49" cy="71" r="2.9" fill="#c89f54" stroke="#96722d" strokeWidth="1" />
          <circle cx="48" cy="70" r="0.85" fill="#fffdf8" />
          <circle cx="65" cy="73" r="2.8" fill="#b5382e" stroke="#852620" strokeWidth="1" />
          <circle cx="64.1" cy="72" r="0.8" fill="#fffdf8" />
          {/* 頂上の星 */}
          <circle cx="48" cy="14" r="8.5" fill="rgba(220,178,92,.22)" stroke="none" />
          <path fill="#e3be6f" stroke="#9b7733" strokeWidth="1.45" d="M48 4.8 L50.8 11.4 L57.8 12.1 L52.5 16.8 L54 23.6 L48 19.9 L42 23.6 L43.5 16.8 L38.2 12.1 L45.2 11.4 Z" />
          <path fill="none" stroke="#fffdf8" strokeWidth="1.3" opacity=".8" d="M46.2 11.5 L48 8.2" />
        </g>
      </svg>

      {/* 左下：リボンとタグの贈り物 */}
      <svg className="xmas-kurun-doodle xmas-kurun-gift" viewBox="0 0 92 92" aria-hidden="true">
        <g filter="url(#xmas-kurun-crayon-berry)" strokeLinecap="round" strokeLinejoin="round" transform="rotate(-4 46 50)">
          <ellipse cx="46" cy="78" rx="29" ry="5.5" fill="rgba(92,72,58,.14)" stroke="none" />
          {/* 本体と陰影 */}
          <rect x="20" y="39" width="52" height="37" rx="3" fill="rgba(181,56,46,.18)" stroke="#8b2a24" strokeWidth="2.1" />
          <path fill="rgba(143,45,40,.16)" stroke="none" d="M52 39 H72 V73 Q72 76 69 76 H52 Z" />
          {/* 蓋の落ち影 */}
          <rect x="20" y="39" width="52" height="5" fill="rgba(118,32,27,.16)" stroke="none" />
          {/* 蓋 */}
          <rect x="15" y="29" width="62" height="12.5" rx="2.6" fill="rgba(181,56,46,.24)" stroke="#8b2a24" strokeWidth="2.1" />
          <path fill="none" stroke="rgba(255,248,240,.65)" strokeWidth="1.8" d="M19 32.5 H36" />
          {/* 金のクロスリボン */}
          <path fill="rgba(214,174,98,.86)" stroke="#9b7733" strokeWidth="1.5" d="M41.5 29 H50.5 V76 H41.5 Z" />
          <path fill="rgba(214,174,98,.62)" stroke="#9b7733" strokeWidth="1.25" d="M20 53 H72 V60 H20 Z" />
          <path fill="none" stroke="rgba(255,250,234,.75)" strokeWidth="1.5" d="M44 31 V74" />
          {/* リボン結び */}
          <path fill="rgba(227,190,111,.80)" stroke="#9b7733" strokeWidth="1.75" d="M46 29 C36 12, 20 15, 25 25 C28 31, 39 29, 46 29 Z M46 29 C56 12, 72 15, 67 25 C64 31, 53 29, 46 29 Z" />
          <path fill="none" stroke="#9b7733" strokeWidth="1.4" d="M31 23 Q37 26 42 27.5 M61 23 Q55 26 50 27.5" />
          <ellipse cx="46" cy="28.5" rx="4.4" ry="3.8" fill="#d8b062" stroke="#9b7733" strokeWidth="1.6" />
          {/* 小さなギフトタグ */}
          <path fill="none" stroke="#9b7733" strokeWidth="1.2" d="M48 30 Q58 37 60 44" />
          <g transform="rotate(14 63 50)">
            <path fill="#fffdf8" stroke="#9b8a6f" strokeWidth="1.35" d="M58 43 H69 V55 L63.5 59 L58 55 Z" />
            <circle cx="63.5" cy="46.2" r="1.2" fill="#b5382e" />
            <path fill="none" stroke="#8b2a24" strokeWidth="1" opacity=".6" d="M60.8 50.5 H66.2 M61.2 53 H65.5" />
          </g>
        </g>
      </svg>

      {/* 右下：柊の葉と小さなベル・音符 */}
      <svg className="xmas-kurun-doodle xmas-kurun-holly" viewBox="0 0 104 86" aria-hidden="true">
        <g filter="url(#xmas-kurun-crayon-ink)" strokeLinecap="round" strokeLinejoin="round">
          {/* 左の柊の葉 */}
          <path fill="rgba(43,82,66,.28)" stroke="#26473a" strokeWidth="2.0" d="M48 52 C38 38, 22 33, 12 40 C19 45, 19 52, 11 58 C21 59, 25 65, 22 72 C32 66, 42 63, 48 52 Z" />
          <path fill="rgba(34,68,54,.16)" stroke="none" d="M48 52 C35 52, 23 56, 13 58 C22 61, 32 64, 48 52 Z" />
          <path fill="none" stroke="#26473a" strokeWidth="1.25" opacity=".75" d="M46 52 Q30 50 16 49" />
          {/* 右の柊の葉 */}
          <path fill="rgba(50,94,74,.26)" stroke="#26473a" strokeWidth="2.0" d="M54 52 C65 37, 81 33, 92 41 C84 46, 85 53, 93 58 C82 60, 79 65, 81 72 C71 66, 61 63, 54 52 Z" />
          <path fill="none" stroke="#26473a" strokeWidth="1.25" opacity=".75" d="M56 52 Q72 50 86 49" />
          {/* 上の小さなゴールドベル */}
          <g transform="rotate(-12 62 24)">
            <path fill="rgba(227,190,111,.56)" stroke="#9b7733" strokeWidth="1.75" d="M52 32 C52 21, 56 15, 62 15 C68 15, 72 21, 72 32 L76 37 H48 Z" />
            <path fill="none" stroke="rgba(255,252,240,.85)" strokeWidth="1.8" d="M56 22 Q54.5 27 54 32" />
            <circle cx="62" cy="39" r="3" fill="#b88b3a" stroke="#856224" strokeWidth="1.2" />
            <path fill="#b5382e" stroke="#852620" strokeWidth="1.15" d="M62 15 C57 10, 53 13, 57 16.5 Z M62 15 C67 10, 71 13, 67 16.5 Z" />
          </g>
          {/* つやのある3粒の赤い実 */}
          <circle cx="47.5" cy="52" r="5" fill="#b5382e" stroke="#852620" strokeWidth="1.3" />
          <circle cx="46" cy="50.3" r="1.4" fill="#fffdf8" opacity=".9" />
          <circle cx="56" cy="52.5" r="5" fill="#b5382e" stroke="#852620" strokeWidth="1.3" />
          <circle cx="54.5" cy="50.8" r="1.4" fill="#fffdf8" opacity=".9" />
          <circle cx="51.8" cy="45" r="5" fill="#c43f34" stroke="#852620" strokeWidth="1.3" />
          <circle cx="50.2" cy="43.3" r="1.4" fill="#fffdf8" opacity=".9" />
          {/* 浮かぶ小さな音符 */}
          <path fill="none" stroke="#c89f54" strokeWidth="1.9" d="M27 28 V14 L38 11 V24" />
          <ellipse cx="24.2" cy="28.5" rx="3.4" ry="2.4" transform="rotate(-18 24.2 28.5)" fill="#c89f54" />
          <ellipse cx="35.2" cy="24.5" rx="3.4" ry="2.4" transform="rotate(-18 35.2 24.5)" fill="#c89f54" />
        </g>
      </svg>

      <div className="xmas-kurun-center">
        {/* 共通クレヨン質感フィルター */}
        <svg className="pointer-events-none absolute h-0 w-0 overflow-hidden" aria-hidden="true">
          <defs>
            <filter id="xmas-kurun-crayon-berry" x="-16%" y="-20%" width="132%" height="140%">
              <feTurbulence type="fractalNoise" baseFrequency="0.24 0.30" numOctaves="3" seed="14" result="xNoiseBerry" />
              <feDisplacementMap in="SourceGraphic" in2="xNoiseBerry" scale="1.65" xChannelSelector="R" yChannelSelector="G" />
            </filter>
            <filter id="xmas-kurun-crayon-ink" x="-16%" y="-20%" width="132%" height="140%">
              <feTurbulence type="fractalNoise" baseFrequency="0.23 0.29" numOctaves="3" seed="17" result="xNoiseInk" />
              <feDisplacementMap in="SourceGraphic" in2="xNoiseInk" scale="1.7" xChannelSelector="R" yChannelSelector="G" />
            </filter>
            <filter id="xmas-kurun-crayon-moustache" x="-6%" y="-14%" width="112%" height="128%">
              <feTurbulence type="fractalNoise" baseFrequency="0.20 0.25" numOctaves="3" seed="21" result="xEdgeGrain" />
              <feDisplacementMap in="SourceGraphic" in2="xEdgeGrain" scale="1.6" xChannelSelector="R" yChannelSelector="G" result="xRoughShape" />
              <feTurbulence type="fractalNoise" baseFrequency="0.52" numOctaves="2" seed="31" result="xPaperTooth" />
              <feColorMatrix
                in="xPaperTooth"
                type="matrix"
                values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -2.2 0 0 0 2.42"
                result="xToothMask"
              />
              <feComposite in="xRoughShape" in2="xToothMask" operator="in" />
            </filter>
          </defs>
        </svg>

        {/* 上：「聖夜の」の頭にサンタ帽がふわりと着地するタイトル */}
        <h2 className="xmas-kurun-title" aria-label="聖夜のシークレットノート">
          <span className="xmas-title-seiya-wrap">
            <svg className="xmas-santa-hat" viewBox="0 0 140 96" aria-hidden="true">
              <g filter="url(#xmas-kurun-crayon-berry)" strokeLinecap="round" strokeLinejoin="round">
                {/* 柔らかな落ち影 */}
                <ellipse cx="62" cy="83" rx="44" ry="6" fill="rgba(42,32,24,.10)" stroke="none" />
                {/* 赤いフェルトの帽体（左から右へ垂れる自然なドレープ） */}
                <path
                  d="M23 70 C28 32, 54 14, 80 15 C99 16, 111 32, 116 49 C105 40, 96 42, 92 49 C96 57, 98 64, 97 70 Z"
                  fill="#b5382e"
                  stroke="#852620"
                  strokeWidth="2.4"
                />
                {/* 右側と折り返し部分の陰影 */}
                <path
                  d="M68 17 C86 19, 102 33, 112 47 C103 40, 95 43, 91 51 C94 58, 96 64, 95 69 H77 C79 52, 76 34, 68 17 Z"
                  fill="rgba(116,24,20,.26)"
                  stroke="none"
                />
                {/* ふんわり光が当たる左のハイライト */}
                <path
                  d="M36 58 C40 38, 52 25, 67 21"
                  fill="none"
                  stroke="rgba(255,232,218,.48)"
                  strokeWidth="3.2"
                />
                {/* 折り返しのしわ線 */}
                <path
                  d="M84 42 C87 48, 88 55, 86 63"
                  fill="none"
                  stroke="rgba(110,24,20,.38)"
                  strokeWidth="1.6"
                />
                {/* ふわふわの白いファー折り返し（もこもこ輪郭） */}
                <path
                  d="M17 70 C14 63, 21 57, 29 59 C34 54, 44 54, 49 58 C56 54, 66 54, 72 58 C79 54, 89 55, 94 59 C101 58, 106 65, 103 73 C101 80, 92 84, 84 81 C76 85, 64 85, 56 81 C47 85, 36 85, 29 81 C21 83, 14 77, 17 70 Z"
                  fill="#fffdf8"
                  stroke="#cec2ad"
                  strokeWidth="2.1"
                />
                {/* ファー下縁の温かな陰影 */}
                <path
                  d="M23 76 C31 81, 41 81, 49 77 C58 82, 70 82, 79 77 C86 81, 95 80, 99 74"
                  fill="none"
                  stroke="rgba(196,182,158,.46)"
                  strokeWidth="2.4"
                />
                {/* 垂れた先のぽんぽん */}
                <g className="xmas-santa-hat-pom">
                  <circle cx="118" cy="54" r="11.5" fill="#fffdf8" stroke="#cec2ad" strokeWidth="2.1" />
                  <path
                    d="M113 61 A8.5 8.5 0 0 0 125.5 55.5"
                    fill="none"
                    stroke="rgba(196,182,158,.45)"
                    strokeWidth="2"
                  />
                  <circle cx="114.5" cy="49.5" r="2.2" fill="#ffffff" stroke="none" opacity=".9" />
                </g>
              </g>
              {/* 帽子に寄り添う金の星きらめき */}
              <g className="xmas-hat-twinkle">
                <path
                  d="M16 26 L18 32 L24 34 L18 36 L16 42 L14 36 L8 34 L14 32 Z"
                  fill="#d8b062"
                />
                <path
                  d="M108 18 L109.4 22 L113.5 23.4 L109.4 24.8 L108 28.8 L106.6 24.8 L102.5 23.4 L106.6 22 Z"
                  fill="#c89f54"
                />
              </g>
            </svg>
            <span className="xmas-title-seiya">聖夜の</span>
          </span>
          <span className="xmas-title-secret">シークレットノート</span>
        </h2>

        {/* 下：くるんと描かれる髭マーク（帽子なし） */}
        <svg
          className="xmas-kurun-art"
          viewBox="0 0 740 215"
          role="img"
          aria-label="中央から左右へくるんと描かれる、クリスマスカラーの髭マーク"
        >
          <defs>
            <clipPath id="xmasKurunClipLeftHalf"><rect x="0" y="0" width="371" height="215" /></clipPath>
            <clipPath id="xmasKurunClipRightHalf"><rect x="369" y="0" width="371" height="215" /></clipPath>
            <mask id="xmasKurunMoustacheMask" maskUnits="userSpaceOnUse">
              <rect width="740" height="215" fill="black" />
              <g clipPath="url(#xmasKurunClipLeftHalf)">
                <path pathLength={100} className="xmas-kurun-mask-body xmas-kurun-body-left" d="M426 104 L365 104 C334 101 292 120 238 148" />
                <path pathLength={100} className="xmas-kurun-mask-curl xmas-kurun-curl-left" d="M244 152 C192 178 126 176 102 142 C86 118 98 90 128 88 C154 86 168 104 162 122 C156 136 134 136 128 122" />
              </g>
              <g clipPath="url(#xmasKurunClipRightHalf)">
                <path pathLength={100} className="xmas-kurun-mask-body xmas-kurun-body-right" d="M314 104 L375 104 C406 101 448 120 502 148" />
                <path pathLength={100} className="xmas-kurun-mask-curl xmas-kurun-curl-right" d="M496 152 C548 178 614 176 638 142 C654 118 642 90 612 88 C586 86 572 104 578 122 C584 136 606 136 612 122" />
              </g>
            </mask>
          </defs>

          <g mask="url(#xmasKurunMoustacheMask)" filter="url(#xmas-kurun-crayon-moustache)">
            <path
              fill="#253832"
              d="M370 86 C356 66 338 62 316 62 C254 62 234 156 174 156 C138 156 112 142 112 120 C112 102 125 94 140 94 C153 94 160 103 160 114 C160 124 151 130 142 130 C136 130 132 126 132 121 C132 117 125 117 125 122 C125 132 133 139 144 139 C159 139 170 128 170 112 C170 94 155 82 136 82 C108 82 88 104 88 134 C88 172 144 188 214 188 C286 188 336 156 362 128 C366 124 368 122 370 122 C372 122 374 124 378 128 C404 156 454 188 526 188 C596 188 652 172 652 134 C652 104 632 82 604 82 C585 82 570 94 570 112 C570 128 581 139 596 139 C607 139 615 132 615 122 C615 117 608 117 608 121 C608 126 604 130 598 130 C589 130 580 124 580 114 C580 103 587 94 600 94 C615 94 628 102 628 120 C628 142 602 156 566 156 C506 156 486 62 424 62 C402 62 384 66 370 86 Z"
            />
            <path
              fill="none"
              stroke="#5b7268"
              strokeWidth="2.6"
              strokeLinecap="round"
              opacity="0.26"
              d="M362 93 C346 75, 326 73, 304 78 C272 86, 246 146, 198 164 M378 93 C394 75, 414 73, 436 78 C468 86, 494 146, 542 164"
            />
          </g>

          <g className="xmas-kurun-heart" filter="url(#xmas-kurun-crayon-berry)">
            <path
              d="M370 96 C360 82 346 88 349 101 C351 110 370 120 370 120 C370 120 389 110 391 101 C394 88 380 82 370 96 Z"
              fill="#b5382e"
            />
          </g>

          <g className="xmas-kurun-spark" filter="url(#xmas-kurun-crayon-ink)" fill="none" stroke="#c89f54" strokeLinecap="round" strokeWidth="3.2">
            <path d="M82 72 L66 48 M64 96 L38 91 M106 62 L105 36" />
          </g>
          <g className="xmas-kurun-spark delay" filter="url(#xmas-kurun-crayon-ink)" fill="none" stroke="#2b4c3f" strokeLinecap="round" strokeWidth="3.2">
            <path d="M658 72 L674 48 M676 96 L702 91 M634 62 L635 36" />
          </g>
        </svg>
      </div>

      <div className="xmas-kurun-loading" aria-hidden="true"><span /></div>
    </div>
  );
}
