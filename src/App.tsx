/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useEffect, useState } from 'react';
import { verifiedSongs as HIGEDAN_SONGS } from './data/fullCatalogSongs';
import type { EraTag } from './data/higedanTypes';
import { sanitizeUserText } from './utils/userInput';
import {
  canonicalUrlForTab,
  CORNER_BY_ID,
  HOME_PAGE_META,
  isPlainLeftClick,
  SITE_FULL_TITLE,
  tabFromPathname,
  tabPath,
} from './config/siteFeatures';
import { HomePage } from './components/home/HomePage';
import { ChristmasSnowOverlay } from './christmas/ChristmasSnowOverlay';
import {
  advanceTapSequence,
  CHRISTMAS_TAP_WINDOW_MS,
  INITIAL_TAP_SEQUENCE_STATE,
  readChristmasMode,
  writeChristmasMode,
  type IntroEntranceMode,
} from './christmas/christmasMode';
import { CHRISTMAS_SONG_BY_ID } from './christmas/christmasSongs';
import { isKurunIntroSeen, markKurunIntroSeen } from './utils/kurunIntroState';
import { useFanRecords } from './hooks/useFanRecords';
import { SiteHeader, ActiveFeatureTab, type SiteTab, SITE_NAV_ITEMS } from './components/SiteHeader';
import { infoPages, infoPageDescriptions, isInfoPage } from './components/info/infoPages';
import { ErrorBoundary } from './components/ErrorBoundary';
import type { QuizSession } from './components/quiz/quizSession';
import { clearStaleQuizSession } from './components/quiz/quizSessionClear';
import type { MoodSession } from './components/mood/moodSession';
import { songPagePath } from './songPages/publishedSongPageIds';
import { PUBLIC_FEATURES } from './config/publicFeatures';
import {
  clearArchiveReturnState,
  clearGuideListReturnState,
  clearGuideReturnState,
  clearTourReturnState,
} from './utils/guideReturnState';
import { clearSongReturnTab, saveSongReturnTab } from './utils/songReturnTab';
import { recordMyNoteFeatureVisited, recordMyNoteSongRead, clearStaleMyNoteProfile } from './utils/myNoteProfile';
import { readStoredResetEpoch } from './hooks/fanRecordStorage';
import { VERIFIED_SONG_IDS } from './data/fullCatalogSongs';
import {
  appendOrCreateSavedSetlist,
  clearStaleSavedSetlists,
  loadSavedSetlists,
  readQuickAddSetlistId,
  readStoredSavedSetlists,
  syncActiveSavedSetlist,
  writeQuickAddSetlistId,
} from './utils/savedSetlists';

const KurunIntroOverlay = React.lazy(() =>
  import('./components/KurunIntroOverlay').then(module => ({ default: module.KurunIntroOverlay }))
);
const MyNoteModal = React.lazy(() =>
  import('./components/MyNoteModal').then(module => ({ default: module.MyNoteModal }))
);

const noteReturnLabels: Partial<Record<SiteTab, string>> = {
  discography: '楽曲ガイドに戻る',
  vocal_range: '音域一覧に戻る',
  sacred_map: '地図に戻る',
  tour_archive: 'ツアーに戻る',
};
const DiscographySection = React.lazy(() =>
  import('./components/DiscographySection').then(module => ({ default: module.DiscographySection }))
);
const SacredMapSection = React.lazy(() =>
  import('./components/SacredMapSection').then(module => ({ default: module.SacredMapSection }))
);
const TourArchivePage = React.lazy(() =>
  import('./components/TourArchivePage').then(module => ({ default: module.TourArchivePage }))
);
const QuizSourceArchivePage = React.lazy(() =>
  import('./components/quiz/QuizSourceArchivePage').then(module => ({ default: module.QuizSourceArchivePage }))
);

const MoodFinderSection = React.lazy(() =>
  import('./components/MoodFinderSection').then(module => ({default: module.MoodFinderSection}))
);
const SetlistBuilderSection = React.lazy(() =>
  import('./components/SetlistBuilderSection').then(module => ({default: module.SetlistBuilderSection}))
);
const QuizSection = React.lazy(() =>
  import('./components/QuizSection').then(module => ({default: module.QuizSection}))
);
const InfoPage = React.lazy(() => import('./components/info/InfoPage'));
const ChristmasLandingPage = React.lazy(() =>
  import('./christmas/ChristmasLandingPage').then(module => ({ default: module.ChristmasLandingPage }))
);
const ChristmasHubPage = React.lazy(() =>
  import('./christmas/ChristmasHubPage').then(module => ({ default: module.ChristmasHubPage }))
);
const ChristmasSongPage = React.lazy(() =>
  import('./christmas/ChristmasSongPage').then(module => ({ default: module.ChristmasSongPage }))
);
const ChristmasKurunIntroOverlay = React.lazy(() =>
  import('./christmas/ChristmasKurunIntroOverlay').then(module => ({ default: module.ChristmasKurunIntroOverlay }))
);

type ChristmasView = null | { kind: 'landing' } | { kind: 'provided' } | { kind: 'song'; songId: string };

function readChristmasViewFromHash(hash: string): ChristmasView {
  const parts = hash.slice(1).split('/');
  if (parts[0] !== 'christmas') return null;
  if (parts[1] === 'provided') return { kind: 'provided' };
  if (parts[1] === 'songs' && parts[2] && CHRISTMAS_SONG_BY_ID.has(parts[2])) {
    return { kind: 'song', songId: parts[2] };
  }
  return { kind: 'landing' };
}

const FEATURE_TAB_META: Record<ActiveFeatureTab, { title: string; description: string }> = {
  home: HOME_PAGE_META,
  mood: CORNER_BY_ID.get('mood')!,
  discography: CORNER_BY_ID.get('discography')!,
  vocal_range: CORNER_BY_ID.get('vocal_range')!,
  sacred_map: CORNER_BY_ID.get('sacred_map')!,
  setlist: CORNER_BY_ID.get('setlist')!,
  tour_archive: CORNER_BY_ID.get('tour_archive')!,
  community: {
    title: `人気曲ランキング投票｜${SITE_FULL_TITLE}`,
    description: 'お使いのブラウザ内でOfficial髭男dismの推し曲に投票・記録できるファン投票コーナー。',
  },
  fan_reviews: {
    title: `感想・考察ノート｜${SITE_FULL_TITLE}`,
    description: '好きな曲の感想やライブの思い出をお使いのブラウザ内に書き残せるメモノート。',
  },
  quiz: CORNER_BY_ID.get('quiz')!,
  quiz_archive: CORNER_BY_ID.get('quiz_archive')!,
};

function updateMetaContent(selector: string, content: string) {
  document.querySelector<HTMLMetaElement>(selector)?.setAttribute('content', content);
}

function isUnpublishedHash(feature: string) {
  return (feature === 'community' && !PUBLIC_FEATURES.ranking) ||
    (feature === 'fan_reviews' && !PUBLIC_FEATURES.reviews);
}

function readLocation(): { tab: SiteTab; songId: string | null } {
  const [feature, song] = window.location.hash.slice(1).split('/');
  if (feature && feature !== 'top') {
    if (isUnpublishedHash(feature)) return {tab: 'home' as const, songId: null};
    if (isInfoPage(feature)) return {tab: feature, songId: null};
    const tab = SITE_NAV_ITEMS.find(item => item.id === feature)?.id ?? 'home';
    const songId = HIGEDAN_SONGS.find(item => item.id === song)?.id ?? null;
    return {tab, songId};
  }
  const pathTab = tabFromPathname(window.location.pathname, import.meta.env.BASE_URL);
  if (pathTab) {
    return { tab: pathTab, songId: null };
  }
  const base = import.meta.env.BASE_URL.endsWith('/')
    ? import.meta.env.BASE_URL
    : `${import.meta.env.BASE_URL}/`;
  const normalizedPath = window.location.pathname.endsWith('/')
    ? window.location.pathname
    : `${window.location.pathname}/`;
  if (normalizedPath === base || window.location.pathname === `${base}index.html`) {
    return { tab: 'home', songId: null };
  }
  const initialDataTab = typeof document !== 'undefined'
    ? document.getElementById('root')?.dataset.initialTab
    : undefined;
  if (initialDataTab && SITE_NAV_ITEMS.some(item => item.id === initialDataTab)) {
    return { tab: initialDataTab as ActiveFeatureTab, songId: null };
  }
  return { tab: 'home', songId: null };
}

export default function App() {
  const [toastMessage, setToastMessage] = useState<string | null>(null);
  const [activeFeatureTab, setActiveFeatureTab] = useState<SiteTab>(() => readLocation().tab);
  const [christmasView, setChristmasView] = useState<ChristmasView>(() => readChristmasViewFromHash(window.location.hash));
  const [isChristmasMode, setIsChristmasMode] = useState<boolean>(() =>
    readChristmasMode() || readChristmasViewFromHash(window.location.hash) !== null
  );
  const brandTapRef = React.useRef(INITIAL_TAP_SEQUENCE_STATE);
  const [brandTapCount, setBrandTapCount] = useState(0);
  const [brandTapPulseKey, setBrandTapPulseKey] = useState(0);
  const brandTapResetTimerRef = React.useRef<number | null>(null);
  const brandTapCompleteTimerRef = React.useRef<number | null>(null);
  const [introEntranceMode, setIntroEntranceMode] = useState<IntroEntranceMode>('instant');
  const [christmasIntroEntranceMode, setChristmasIntroEntranceMode] = useState<IntroEntranceMode>('bloom');
  const pendingChristmasVeilActionRef = React.useRef<(() => void) | null>(null);
  const pendingNormalVeilActionRef = React.useRef<(() => void) | null>(null);
  const [activityVisit, setActivityVisit] = useState(0);
  const prevTabRef = React.useRef<SiteTab>(activeFeatureTab);
  const pendingFocusTabRef = React.useRef<SiteTab | null>(null);
  const mainRef = React.useRef<HTMLElement>(null);
  const [discographyEraPreset, setDiscographyEraPreset] = useState<EraTag | 'all'>('all');
  const [isIntroOpen, setIsIntroOpen] = useState<boolean>(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('intro') === '1') return true;
    if (readChristmasViewFromHash(window.location.hash) !== null) return false;
    const initial = readLocation();
    return initial.tab === 'home' && !initial.songId && !isKurunIntroSeen();
  });
  const [hasOpenedIntro, setHasOpenedIntro] = useState<boolean>(() => isIntroOpen);
  const [introReplayToken, setIntroReplayToken] = useState(0);
  const [isChristmasIntroOpen, setIsChristmasIntroOpen] = useState(false);
  const [hasOpenedChristmasIntro, setHasOpenedChristmasIntro] = useState(false);
  const [christmasIntroReplayToken, setChristmasIntroReplayToken] = useState(0);

  const clearBrandTapTimers = React.useCallback(() => {
    if (brandTapResetTimerRef.current !== null) {
      window.clearTimeout(brandTapResetTimerRef.current);
      brandTapResetTimerRef.current = null;
    }
    if (brandTapCompleteTimerRef.current !== null) {
      window.clearTimeout(brandTapCompleteTimerRef.current);
      brandTapCompleteTimerRef.current = null;
    }
  }, []);

  const resetBrandTapFeedback = React.useCallback(() => {
    clearBrandTapTimers();
    brandTapRef.current = INITIAL_TAP_SEQUENCE_STATE;
    setBrandTapCount(0);
  }, [clearBrandTapTimers]);

  useEffect(() => {
    return () => {
      clearBrandTapTimers();
    };
  }, [clearBrandTapTimers]);

  const handleCloseChristmasIntro = React.useCallback(() => {
    setIsChristmasIntroOpen(false);
  }, []);

  const handleChristmasVeilCovered = React.useCallback(() => {
    resetBrandTapFeedback();
    const action = pendingChristmasVeilActionRef.current;
    pendingChristmasVeilActionRef.current = null;
    action?.();
  }, [resetBrandTapFeedback]);

  const handleReplayChristmasIntro = React.useCallback((mode: IntroEntranceMode = 'bloom', onCovered?: () => void) => {
    pendingChristmasVeilActionRef.current = onCovered ?? null;
    setChristmasIntroEntranceMode(mode);
    setHasOpenedChristmasIntro(true);
    setChristmasIntroReplayToken((n) => n + 1);
    setIsChristmasIntroOpen(true);
  }, []);

  const handleCloseIntro = React.useCallback(() => {
    markKurunIntroSeen();
    setIsIntroOpen(false);
  }, []);

  const handleNormalVeilCovered = React.useCallback(() => {
    resetBrandTapFeedback();
    const action = pendingNormalVeilActionRef.current;
    pendingNormalVeilActionRef.current = null;
    action?.();
  }, [resetBrandTapFeedback]);

  const handleReplayIntro = React.useCallback((mode: IntroEntranceMode = 'instant', onCovered?: () => void) => {
    pendingNormalVeilActionRef.current = onCovered ?? null;
    setIntroEntranceMode(mode);
    setHasOpenedIntro(true);
    setIntroReplayToken((n) => n + 1);
    setIsIntroOpen(true);
  }, []);

  const toastTimerRef = React.useRef<number | null>(null);
  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const showToast = React.useCallback((msg: string) => {
    const safeMsg = sanitizeUserText(msg, 120);
    setToastMessage(safeMsg);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      setToastMessage(null);
      toastTimerRef.current = null;
    }, 2600);
  }, []);

  useEffect(() => {
    const restore = (event?: Event) => {
      const nextChristmas = readChristmasViewFromHash(window.location.hash);
      if (nextChristmas) {
        setIsChristmasMode(true);
        writeChristmasMode(true);
        setChristmasView(nextChristmas);
        setActiveFeatureTab('home');
        prevTabRef.current = 'home';
        pendingFocusTabRef.current = 'home';
        window.scrollTo({ top: 0, behavior: 'instant' });
        return;
      }
      setChristmasView(null);
      if (isUnpublishedHash(window.location.hash.slice(1).split('/')[0])) {
        window.history.replaceState(null, '', `${import.meta.env.BASE_URL}#home`);
      }
      const {tab, songId} = readLocation();
      const pagePath = songId ? songPagePath(songId) : null;
      if (pagePath) {
        saveSongReturnTab(tab);
        window.location.replace(`${import.meta.env.BASE_URL}${pagePath}`);
        return;
      }
      if (tab !== 'discography' && tab !== 'vocal_range' && tab !== 'sacred_map' && tab !== 'quiz_archive' && tab !== 'tour_archive') {
        clearGuideReturnState();
      } else {
        clearSongReturnTab();
        if (tab === 'quiz_archive') {
          clearGuideListReturnState();
          clearTourReturnState();
        } else if (tab === 'tour_archive') {
          clearGuideListReturnState();
          clearArchiveReturnState();
        } else {
          clearArchiveReturnState();
          clearTourReturnState();
        }
      }
      const tabChanged = prevTabRef.current !== tab;
      if (!tabChanged && event?.type === 'popstate' && (tab === 'mood' || tab === 'quiz')) {
        setActivityVisit(visit => visit + 1);
      }
      prevTabRef.current = tab;
      if (tabChanged && !songId) {
        pendingFocusTabRef.current = tab;
      }
      setActiveFeatureTab(tab);
      if (tabChanged && !songId) {
        window.scrollTo({ top: 0, behavior: 'instant' });
      }
    };
    window.addEventListener('hashchange', restore);
    window.addEventListener('popstate', restore);
    restore();
    return () => {
      window.removeEventListener('hashchange', restore);
      window.removeEventListener('popstate', restore);
    };
  }, []);

  const handleSelectTab = React.useCallback((tab: SiteTab, eraPreset: EraTag | 'all' = 'all') => {
    clearGuideReturnState();
    resetBrandTapFeedback();
    setChristmasView(null);
    prevTabRef.current = tab;
    pendingFocusTabRef.current = tab;
    setDiscographyEraPreset(eraPreset);
    setActiveFeatureTab(tab);
    const nextUrl = tabPath(tab, import.meta.env.BASE_URL);
    const currentUrl = `${window.location.pathname}${window.location.hash}`;
    const revisitingActivity = tab === activeFeatureTab && (tab === 'mood' || tab === 'quiz');
    if (currentUrl !== nextUrl || revisitingActivity) {
      const entry = tab === 'mood' ? { newMoodVisit: true } : tab === 'quiz' ? { chooseNextQuiz: true } : null;
      window.history.pushState(entry, '', nextUrl);
    }
    if (revisitingActivity) setActivityVisit(visit => visit + 1);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [activeFeatureTab, resetBrandTapFeedback]);

  const handleOpenChristmas = React.useCallback(() => {
    setIsChristmasMode(true);
    writeChristmasMode(true);
    setChristmasView({ kind: 'landing' });
    setActiveFeatureTab('home');
    prevTabRef.current = 'home';
    pendingFocusTabRef.current = 'home';
    window.history.pushState(null, '', `${import.meta.env.BASE_URL}#christmas`);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const handleOpenChristmasProvided = React.useCallback(() => {
    setIsChristmasMode(true);
    writeChristmasMode(true);
    setChristmasView({ kind: 'provided' });
    setActiveFeatureTab('home');
    prevTabRef.current = 'home';
    pendingFocusTabRef.current = 'home';
    window.history.pushState(null, '', `${import.meta.env.BASE_URL}#christmas/provided`);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, []);

  const handleExitChristmas = React.useCallback(() => {
    writeChristmasMode(false);
    setIsChristmasMode(false);
    setIsChristmasIntroOpen(false);
    setChristmasView(null);
    brandTapRef.current = INITIAL_TAP_SEQUENCE_STATE;
    if (window.location.hash.startsWith('#christmas')) {
      window.history.pushState(null, '', tabPath('home', import.meta.env.BASE_URL));
    }
    setActiveFeatureTab('home');
    prevTabRef.current = 'home';
    showToast('いつものノートに戻しました。');
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [showToast]);

  const handleBrandTap = React.useCallback(() => {
    if (isIntroOpen || isChristmasIntroOpen) return;
    if (christmasView?.kind === 'provided' || christmasView?.kind === 'song') {
      resetBrandTapFeedback();
      handleOpenChristmas();
      return;
    }
    const result = advanceTapSequence(brandTapRef.current, Date.now());
    brandTapRef.current = result.nextState;
    if (!result.triggered) {
      setBrandTapCount(result.nextState.count);
      setBrandTapPulseKey((k) => k + 1);
      if (brandTapResetTimerRef.current !== null) {
        window.clearTimeout(brandTapResetTimerRef.current);
      }
      brandTapResetTimerRef.current = window.setTimeout(() => {
        resetBrandTapFeedback();
      }, CHRISTMAS_TAP_WINDOW_MS);
      if (result.nextState.count >= 2) {
        if (christmasView?.kind === 'landing') {
          void import('./components/KurunIntroOverlay');
        } else {
          void import('./christmas/ChristmasKurunIntroOverlay');
        }
      }
      return;
    }

    clearBrandTapTimers();
    setBrandTapCount(5);
    setBrandTapPulseKey((k) => k + 1);
    brandTapCompleteTimerRef.current = window.setTimeout(() => {
      setBrandTapCount(0);
      brandTapCompleteTimerRef.current = null;
    }, 650);

    if (christmasView?.kind === 'landing') {
      handleReplayIntro('bloom', () => {
        handleExitChristmas();
      });
      return;
    }

    handleReplayChristmasIntro('bloom', () => {
      handleOpenChristmas();
      showToast('メリークリスマス！特別ページが開きました。');
    });
  }, [
    christmasView,
    clearBrandTapTimers,
    handleExitChristmas,
    handleOpenChristmas,
    handleReplayChristmasIntro,
    handleReplayIntro,
    isChristmasIntroOpen,
    isIntroOpen,
    resetBrandTapFeedback,
    showToast,
  ]);

  const handleSelectChristmasSong = React.useCallback((songId: string) => {
    if (!CHRISTMAS_SONG_BY_ID.has(songId)) {
      handleOpenChristmas();
      return;
    }
    setIsChristmasMode(true);
    writeChristmasMode(true);
    setChristmasView({ kind: 'song', songId });
    setActiveFeatureTab('home');
    prevTabRef.current = 'home';
    pendingFocusTabRef.current = 'home';
    window.history.pushState(null, '', `${import.meta.env.BASE_URL}#christmas/songs/${songId}`);
    window.scrollTo({ top: 0, behavior: 'instant' });
  }, [handleOpenChristmas]);

  useEffect(() => {
    if (christmasView?.kind === 'song') {
      const song = CHRISTMAS_SONG_BY_ID.get(christmasView.songId);
      if (song) {
        const title = `${song.title}（${song.artist}）｜楽曲提供・共作・コラボガイド｜${SITE_FULL_TITLE}`;
        document.title = title;
        updateMetaContent('meta[name="description"]', song.overview[0] ?? HOME_PAGE_META.description);
        updateMetaContent('meta[property="og:title"]', title);
        updateMetaContent('meta[name="twitter:title"]', title);
        return;
      }
    }
    if (christmasView?.kind === 'provided') {
      const title = `楽曲提供・共作・コラボガイド｜${SITE_FULL_TITLE}`;
      const desc = 'Official髭男dismの楽曲提供・共作・コラボ・山根万理奈さんとの共演作11曲を紙面テイストで辿るクリスマス特別ページ。';
      document.title = title;
      updateMetaContent('meta[name="description"]', desc);
      updateMetaContent('meta[property="og:title"]', title);
      updateMetaContent('meta[name="twitter:title"]', title);
      return;
    }
    if (christmasView?.kind === 'landing') {
      const title = `聖夜のシークレットノート｜${SITE_FULL_TITLE}`;
      const desc = 'いつものノートのすぐ隣にある、クリスマスだけのもう一冊のノート。';
      document.title = title;
      updateMetaContent('meta[name="description"]', desc);
      updateMetaContent('meta[property="og:title"]', title);
      updateMetaContent('meta[name="twitter:title"]', title);
      return;
    }
    const meta = isInfoPage(activeFeatureTab)
      ? {
          title: `${infoPages[activeFeatureTab]}｜115万キロのファンノート — Official髭男dism 非公式ファンサイト`,
          description: infoPageDescriptions[activeFeatureTab],
        }
      : FEATURE_TAB_META[activeFeatureTab];
    const canonical = canonicalUrlForTab(activeFeatureTab);
    document.title = meta.title;
    updateMetaContent('meta[name="description"]', meta.description);
    updateMetaContent('meta[property="og:title"]', meta.title);
    updateMetaContent('meta[property="og:description"]', meta.description);
    updateMetaContent('meta[property="og:url"]', canonical);
    updateMetaContent('meta[name="twitter:title"]', meta.title);
    updateMetaContent('meta[name="twitter:description"]', meta.description);
    document.querySelector<HTMLLinkElement>('link[rel="canonical"]')?.setAttribute('href', canonical);
  }, [activeFeatureTab, christmasView]);

  const records = useFanRecords(showToast);
  const selectSong = React.useCallback((id: string | null) => {
    const editorialPath = id ? songPagePath(id) : null;
    if (id) {
      recordMyNoteSongRead(id, records.resetEpoch);
    }
    if (editorialPath) {
      saveSongReturnTab(activeFeatureTab);
      window.location.assign(`${import.meta.env.BASE_URL}${editorialPath}`);
      return;
    }
    if (id === null) {
      if (window.history.state?.songParent === activeFeatureTab) {
        window.history.back();
        return;
      }
      window.history.replaceState(null, '', '#' + activeFeatureTab);
    } else {
      window.history.pushState({songParent: activeFeatureTab}, '', '#' + activeFeatureTab + '/' + id);
    }
  }, [activeFeatureTab, records.resetEpoch]);
  const [isMenuOpen, setIsMenuOpen] = React.useState(false);
  const [hasLoadedMyNote, setHasLoadedMyNote] = React.useState(false);
  const [isMyNoteOpen, setIsMyNoteOpen] = React.useState(false);
  const [setlistSyncVersion, setSetlistSyncVersion] = React.useState(0);

  useEffect(() => {
    if (pendingFocusTabRef.current !== activeFeatureTab || isIntroOpen || isMenuOpen || isMyNoteOpen) return undefined;
    let attempts = 0;
    let timerId: number | null = null;
    const focusHeadingOrMain = () => {
      const container = mainRef.current;
      if (!container) return;
      const heading = container.querySelector<HTMLElement>('h1');
      if (heading) {
        heading.tabIndex = -1;
        heading.focus({ preventScroll: true });
        pendingFocusTabRef.current = null;
        return;
      }
      if (attempts < 15) {
        attempts += 1;
        timerId = window.setTimeout(focusHeadingOrMain, 50);
      } else {
        container.focus({ preventScroll: true });
        pendingFocusTabRef.current = null;
      }
    };
    const rafId = window.requestAnimationFrame(focusHeadingOrMain);
    return () => {
      window.cancelAnimationFrame(rafId);
      if (timerId !== null) window.clearTimeout(timerId);
    };
  }, [activeFeatureTab, isIntroOpen, isMenuOpen, isMyNoteOpen]);
  const quizSession = React.useMemo<{current: QuizSession | null}>(() => ({current: null}), [records.resetEpoch]);
  const moodSession = React.useMemo<{current: MoodSession | null}>(() => ({current: null}), [records.resetEpoch]);
  const { songs, setlist } = records;

  const [initialStoredEpoch] = useState(() => readStoredResetEpoch() ?? '');
  const [quickAddSetlistId, setQuickAddSetlistId] = useState<string | null>(() =>
    readQuickAddSetlistId(initialStoredEpoch),
  );
  const updateQuickAddTarget = React.useCallback((id: string | null) => {
    const activeEpoch = records.resetEpoch || initialStoredEpoch;
    setQuickAddSetlistId(id);
    writeQuickAddSetlistId(id, activeEpoch);
  }, [records.resetEpoch, initialStoredEpoch]);
  const prevResetEpochRef = React.useRef(records.resetEpoch || initialStoredEpoch);

  useEffect(() => {
    const currentEpoch = records.resetEpoch;
    if (currentEpoch && prevResetEpochRef.current && prevResetEpochRef.current !== currentEpoch) {
      prevResetEpochRef.current = currentEpoch;
      updateQuickAddTarget(null);
    } else if (currentEpoch && !prevResetEpochRef.current) {
      prevResetEpochRef.current = currentEpoch;
    }
    if (!currentEpoch) return;
    const epoch = currentEpoch;
    clearStaleQuizSession(epoch);
    clearStaleSavedSetlists(epoch);
    void import('./components/mood/moodSession').then(({ clearStaleMoodSession }) => clearStaleMoodSession(epoch));
    void import('./components/quiz/quizVolumeRecords').then(({ clearStaleQuizVolumeScores }) => clearStaleQuizVolumeScores(epoch));
    clearStaleMyNoteProfile(epoch);
  }, [records.resetEpoch, updateQuickAddTarget]);

  useEffect(() => {
    if (activeFeatureTab === 'vocal_range') {
      recordMyNoteFeatureVisited('vocal_range', records.resetEpoch);
    } else if (activeFeatureTab === 'quiz_archive') {
      recordMyNoteFeatureVisited('quiz_archive', records.resetEpoch);
    } else if (activeFeatureTab === 'setlist') {
      updateQuickAddTarget(null);
    }
  }, [activeFeatureTab, records.resetEpoch, updateQuickAddTarget]);

  const activeEpoch = records.resetEpoch || initialStoredEpoch;
  const activeSavedSetlistId = React.useMemo(
    () => readStoredSavedSetlists(VERIFIED_SONG_IDS, { expectedEpoch: activeEpoch })?.activeId ?? null,
    [activeEpoch, setlist, setlistSyncVersion],
  );
  const setlistSongIds = React.useMemo(() => setlist.map((s) => s.songId), [setlist]);
  const isQuickAddTargetActive =
    Boolean(quickAddSetlistId) &&
    (activeSavedSetlistId === null || activeSavedSetlistId === quickAddSetlistId);
  const quickAddVisibleSongIds = React.useMemo(
    () => (setlist.length === 0 || isQuickAddTargetActive ? setlistSongIds : []),
    [setlist.length, isQuickAddTargetActive, setlistSongIds],
  );

  const handleQuickAddToSetlist = React.useCallback((songId: string) => {
    const song = songs.find(s => s.id === songId);
    if (!song) return;
    const currentTitle = sanitizeUserText(records.setlistTitle, 160) || 'マイ・ドリームライブ';

    if (setlist.length === 0) {
      const loaded = loadSavedSetlists(VERIFIED_SONG_IDS, currentTitle, setlist, {
        expectedEpoch: records.resetEpoch,
      });
      const synced = syncActiveSavedSetlist(loaded, currentTitle, setlist);
      updateQuickAddTarget(synced.activeId);
      void records.addToSetlist(songId);
      return;
    }

    const loaded = loadSavedSetlists(VERIFIED_SONG_IDS, currentTitle, setlist, {
      expectedEpoch: records.resetEpoch,
    });
    const synced = syncActiveSavedSetlist(loaded, currentTitle, setlist);
    if (quickAddSetlistId && quickAddSetlistId === synced.activeId) {
      void records.addToSetlist(songId);
      return;
    }

    const { created } = appendOrCreateSavedSetlist({
      validSongIds: VERIFIED_SONG_IDS,
      currentTitle,
      currentEntries: setlist,
      nextEntries: [{ songId, isEncore: false }],
      expectedEpoch: records.resetEpoch,
    });
    records.replaceSetlistSilently(created.entries, created.title);
    setSetlistSyncVersion(v => v + 1);
    updateQuickAddTarget(created.id);
    showToast(`「${currentTitle}」を保存したまま、「${created.title}」を作成して「${song.title}」を追加しました！`);
  }, [songs, records, setlist, quickAddSetlistId, updateQuickAddTarget, showToast]);

  const anyIntroOpen = isIntroOpen || isChristmasIntroOpen;

  return (
    <div className={`min-h-screen flex flex-col notebook-canvas text-[#253331]${isChristmasMode || christmasView ? ' christmas-mode' : ''}`}>
      {(isChristmasMode || christmasView) && <ChristmasSnowOverlay />}
      {hasOpenedIntro && (
        <ErrorBoundary fallback={null}>
          <React.Suspense fallback={null}>
            <KurunIntroOverlay
              isOpen={isIntroOpen}
              replayToken={introReplayToken}
              entranceMode={introEntranceMode}
              onVeilCovered={handleNormalVeilCovered}
              onClose={handleCloseIntro}
            />
          </React.Suspense>
        </ErrorBoundary>
      )}
      {hasOpenedChristmasIntro && (
        <ErrorBoundary fallback={null}>
          <React.Suspense fallback={null}>
            <ChristmasKurunIntroOverlay
              isOpen={isChristmasIntroOpen}
              replayToken={christmasIntroReplayToken}
              entranceMode={christmasIntroEntranceMode}
              onVeilCovered={handleChristmasVeilCovered}
              onClose={handleCloseChristmasIntro}
            />
          </React.Suspense>
        </ErrorBoundary>
      )}
      <div
        className="flex flex-1 flex-col"
        aria-hidden={anyIntroOpen || undefined}
        inert={anyIntroOpen || undefined}
      >
      <a href="#top" className="skip-link" onClick={event => {
        if (!isPlainLeftClick(event) || !mainRef.current) return;
        event.preventDefault();
        mainRef.current.focus({ preventScroll: true });
        mainRef.current.scrollIntoView({ block: 'start', behavior: 'instant' });
      }}>本文へ移動</a>
      {records.storageNotice && (
        <p role="alert" className="bg-amber-100 p-3 text-sm">
          {records.storageNotice}{' '}
          <button type="button" className="underline" onClick={records.downloadRecords}>画面上の記録を書き出す</button>
        </p>
      )}
      <SiteHeader
        activeTab={activeFeatureTab}
        onSelectTab={handleSelectTab}
        onReplayIntro={() => handleReplayIntro('instant')}
        onMenuOpenChange={setIsMenuOpen}
        onOpenMyNote={() => {
          setHasLoadedMyNote(true);
          setIsMyNoteOpen(true);
        }}
        onInstallFeedback={showToast}
        isMyNoteOpen={isMyNoteOpen}
        setlistCount={setlist.length}
        isChristmasMode={isChristmasMode || christmasView !== null}
        isChristmasView={christmasView !== null && christmasView.kind !== 'landing'}
        isChristmasLanding={christmasView?.kind === 'landing'}
        brandTapCount={brandTapCount}
        brandTapPulseKey={brandTapPulseKey}
        onBrandTap={handleBrandTap}
      />

      {/* Main Content Area Protected by ErrorBoundary */}
      <ErrorBoundary onResetApp={() => handleSelectTab('home', 'all')}>
        <main
          ref={mainRef}
          id="top"
          tabIndex={-1}
          aria-hidden={isMenuOpen || undefined}
          inert={anyIntroOpen || isMenuOpen || undefined}
          className="flex-1 scroll-mt-16 outline-none"
        >
          {christmasView !== null ? (
            <React.Suspense fallback={<div role="status" aria-label="読み込み中" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 min-h-[50vh]"><span className="text-sm text-[#57534E]">読み込み中…</span></div>}>
              {christmasView.kind === 'song' && CHRISTMAS_SONG_BY_ID.get(christmasView.songId) ? (
                <ChristmasSongPage
                  song={CHRISTMAS_SONG_BY_ID.get(christmasView.songId)!}
                  onBackToHub={handleOpenChristmasProvided}
                  onSelectChristmasSong={handleSelectChristmasSong}
                  onBackToHome={handleExitChristmas}
                />
              ) : christmasView.kind === 'provided' ? (
                <ChristmasHubPage
                  onSelectSong={handleSelectChristmasSong}
                  onBackToLanding={handleOpenChristmas}
                  onExitChristmas={handleExitChristmas}
                />
              ) : (
                <ChristmasLandingPage
                  onOpenProvidedGuide={handleOpenChristmasProvided}
                  onExitChristmas={handleExitChristmas}
                  onReplayChristmasIntro={() => handleReplayChristmasIntro('bloom')}
                />
              )}
            </React.Suspense>
          ) : activeFeatureTab === 'home' ? (
            <HomePage
              songs={songs}
              onSelectTab={handleSelectTab}
              onSelectSong={selectSong}
            />
          ) : isInfoPage(activeFeatureTab) ? (
            <React.Suspense fallback={<div role="status" aria-label="読み込み中" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 min-h-[50vh]"><span className="text-sm text-[#57534E]">読み込み中…</span></div>}>
              <InfoPage
                page={activeFeatureTab}
                onSelectTab={handleSelectTab}
                onExportRecords={records.downloadRecords}
                onImportRecords={records.importRecords}
                onResetAllUserData={records.resetAllUserData}
              />
            </React.Suspense>
          ) : (
            /* 各コンテンツの画面 */
            <div>

              <React.Suspense fallback={<div role="status" aria-label="読み込み中" className="mx-auto max-w-6xl px-4 py-12 sm:px-6 lg:px-8 min-h-[50vh]"><span className="text-sm text-[#57534E]">読み込み中…</span></div>}>
                {activeFeatureTab === 'mood' && (
                  <MoodFinderSection
                    key={`${records.resetEpoch}:${activityVisit}`}
                    resetEpoch={records.resetEpoch}
                    sessionRef={moodSession}
                    songs={songs}
                    onSelectSong={(song) => selectSong(song.id)}
                    onAddToSetlist={handleQuickAddToSetlist}
                    onRemoveFromSetlist={records.removeFromSetlist}
                    setlistSongIds={quickAddVisibleSongIds}
                  />
                )}

                {(activeFeatureTab === 'discography' ||
                  activeFeatureTab === 'vocal_range') && (
                  <DiscographySection
                    songs={songs}
                    onSelectSong={(song) => selectSong(song.id)}
                    onSelectView={(view) => handleSelectTab(view)}
                    onAddToSetlist={handleQuickAddToSetlist}
                    onRemoveFromSetlist={records.removeFromSetlist}
                    setlistSongIds={quickAddVisibleSongIds}
                    initialSubView={
                      activeFeatureTab === 'vocal_range' ? 'vocal_range' : 'discography'
                    }
                    initialEraFilter={discographyEraPreset}
                  />
                )}

                {activeFeatureTab === 'sacred_map' && (
                  <SacredMapSection
                    songs={songs}
                    visitedSpotIds={records.visitedSpotIds}
                    onToggleVisitedSpot={records.toggleVisitedSpot}
                  />
                )}

                {activeFeatureTab === 'setlist' && (
                  <SetlistBuilderSection
                    key={`builder:${records.resetEpoch}:${setlistSyncVersion}`}
                    songs={songs}
                    setlist={setlist}
                    setlistTitle={records.setlistTitle}
                    resetEpoch={records.resetEpoch}
                    onChangeTitle={records.changeTitle}
                    onAddSong={records.addToSetlist}
                    onRemoveSong={records.removeFromSetlist}
                    onMoveSong={records.moveSetlistSong}
                    onToggleEncore={records.toggleEncore}
                    onLoadPresetSetlist={records.loadPresetSetlist}
                    onReplaceSetlistSilently={records.replaceSetlistSilently}
                    attendedTourIds={records.attendedTourIds}
                    onToggleAttendedTour={records.toggleAttendedTour}
                    onExportRecords={records.downloadRecords}
                    onImportRecords={records.importRecords}
                    onOpenPrivacy={() => handleSelectTab('privacy')}
                    onSelectSong={(song) => selectSong(song.id)}
                  />
                )}

                {activeFeatureTab === 'tour_archive' && (
                  <TourArchivePage
                    attendedTourIds={records.attendedTourIds}
                    onToggleAttendedTour={records.toggleAttendedTour}
                    validSongIds={VERIFIED_SONG_IDS}
                    hasSetlistItems={setlist.length > 0}
                    currentSetlistTitle={
                      sanitizeUserText(records.setlistTitle, 160) || 'マイ・ドリームライブ'
                    }
                    onCreateSetlistFromTour={(entries, title) => {
                      updateQuickAddTarget(null);
                      if (setlist.length === 0) {
                        if (records.loadPresetSetlist(entries, title, { skipConfirm: true })) {
                          handleSelectTab('setlist');
                        }
                        return;
                      }
                      const { created } = appendOrCreateSavedSetlist({
                        validSongIds: VERIFIED_SONG_IDS,
                        currentTitle: records.setlistTitle,
                        currentEntries: setlist,
                        nextTitle: title,
                        nextEntries: entries,
                        expectedEpoch: records.resetEpoch,
                      });
                      records.replaceSetlistSilently(created.entries, created.title);
                      showToast(`「${created.title}」を新しいMYセトリとして作成しました（元のセトリも保存済みです）`);
                      handleSelectTab('setlist');
                    }}
                    onOpenPrivacy={() => handleSelectTab('privacy')}
                    resetEpoch={records.resetEpoch}
                  />
                )}

                {activeFeatureTab === 'quiz' && (
                  <QuizSection
                    key={`${records.resetEpoch}:${activityVisit}`}
                    resetEpoch={records.resetEpoch}
                    sessionRef={quizSession}
                    songs={songs}
                    onSelectSong={(song) => selectSong(song.id)}
                    initialTab="quiz"
                    bestQuizScore={records.bestQuizScore}
                    onUpdateBestScore={records.updateBestQuizScore}
                    onOpenArchive={() => handleSelectTab('quiz_archive')}
                  />
                )}

                {activeFeatureTab === 'quiz_archive' && (
                  <QuizSourceArchivePage
                    songs={songs}
                    onSelectSong={(song) => selectSong(song.id)}
                    resetEpoch={records.resetEpoch}
                  />
                )}
              </React.Suspense>
            </div>
          )}
        </main>
      </ErrorBoundary>

      {/* Clean Archival Notebook Footer */}
      <footer
        aria-hidden={isMenuOpen || undefined}
        inert={anyIntroOpen || isMenuOpen || undefined}
        className="border-t border-[#e2d8c5] bg-[#f4efe4]/90 py-8 mt-8"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 space-y-1.5 text-xs text-[#57534E]">
          <p className="font-note-serif text-sm font-bold text-[#253331]">
            © 115万キロのファンノート — Official髭男dism 非公式ファンサイト
            {' '}<a href="https://katakatalab.com/guides/tool-updates.html#higedanfan" target="_blank" rel="noopener" aria-label="更新履歴（新しいタブで開く）" className="ml-2 inline-flex min-h-[28px] items-center text-xs font-normal underline underline-offset-2 hover:text-[#C83E2B]">更新履歴</a>
          </p>
          <p className="leading-relaxed">
            ※当サイトはファンによる非公式ファンサイトであり、Official髭男dism公式および所属事務所・レコード会社とは一切関係ありません。
          </p>
          <p className="text-[11px] leading-relaxed text-[#57534E]">
            ※MYセトリや参戦・訪問記録はお使いのブラウザ内に保存されます（書き出し・初期化は<a href={tabPath('privacy', import.meta.env.BASE_URL)} onClick={(e) => { if (isPlainLeftClick(e)) { e.preventDefault(); handleSelectTab('privacy'); } }} className="inline-flex min-h-[28px] items-center py-0.5 underline underline-offset-2 hover:text-[#C83E2B]">プライバシーポリシー</a>から行えます）。
          </p>
        </div>
      </footer>

      {/* Toast Notification */}
      {toastMessage && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-5 right-5 z-50 rounded-lg border border-[#1C1917] bg-[#1C1917] px-4 py-3 text-xs font-bold text-[#FBF9F5] shadow-lg"
        >
          {toastMessage}
        </div>
      )}
      </div>

      {hasLoadedMyNote && (
        <ErrorBoundary
          fallback={
            isMyNoteOpen ? (
              <div
                role="alert"
                className="fixed bottom-5 right-5 z-50 flex items-center gap-3 rounded-lg border border-[#D5CEC2] bg-[#FFFDF8] px-4 py-3 text-xs font-bold text-[#1C1917] shadow-lg"
              >
                <span>マイノートを開けませんでした。再読み込みをお試しください。</span>
                <button
                  type="button"
                  onClick={() => setIsMyNoteOpen(false)}
                  className="underline cursor-pointer"
                >
                  閉じる
                </button>
              </div>
            ) : null
          }
        >
          <React.Suspense fallback={null}>
            <MyNoteModal
              isOpen={isMyNoteOpen}
              onClose={() => setIsMyNoteOpen(false)}
              returnLabel={noteReturnLabels[activeFeatureTab]}
              songs={songs}
              setlist={setlist}
              setlistTitle={records.setlistTitle}
              resetEpoch={records.resetEpoch}
              visitedSpotIds={records.visitedSpotIds}
              attendedTourIds={records.attendedTourIds}
              bestQuizScore={records.bestQuizScore}
              votedKeys={records.votedKeys}
              reviews={records.reviews}
              onNavigateTab={(tab) => {
                setIsMyNoteOpen(false);
                handleSelectTab(tab);
              }}
              onNavigateSong={(id) => {
                setIsMyNoteOpen(false);
                selectSong(id);
              }}
              onSwitchSavedSetlist={(entries, title) => {
                updateQuickAddTarget(null);
                records.replaceSetlistSilently(entries, title);
                setSetlistSyncVersion((v) => v + 1);
              }}
              onExportRecords={records.downloadRecords}
            />
          </React.Suspense>
        </ErrorBoundary>
      )}
    </div>
  );
}
