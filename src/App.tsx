import { useCallback, useEffect, useRef, useState } from 'react';
import ErrorBoundary from './components/ErrorBoundary';
import Header, { type Page } from './components/Header';
import LetterPracticePage from './pages/LetterPracticePage';
import TypingTestPage from './pages/TypingTestPage';
import { loadSettings, saveSettings } from './lib/storage';
import type { AppSettings } from './lib/types';

const LETTERS_HASH = '#/letters';
const pageFromHash = (): Page => (window.location.hash.startsWith(LETTERS_HASH) ? 'letters' : 'test');

/** App shell: shared settings (theme, sound), header, and hash-based page switching. */
export default function App() {
  const [settings, setSettings] = useState<AppSettings>(loadSettings);
  const [page, setPage] = useState<Page>(pageFromHash);

  // Persist settings and apply the theme.
  useEffect(() => {
    saveSettings(settings);
    document.documentElement.dataset.theme = settings.theme;
  }, [settings]);

  useEffect(() => {
    const onHash = () => setPage(pageFromHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [page]);

  const navigate = useCallback((to: Page) => {
    window.location.hash = to === 'letters' ? LETTERS_HASH : '#/';
    setPage(to);
  }, []);

  const updateSettings = useCallback((patch: Partial<AppSettings>) => setSettings((s) => ({ ...s, ...patch })), []);

  // The logo starts a new passage on whichever page is open.
  const newPassageRef = useRef<(() => void) | null>(null);
  const registerNewPassage = useCallback((fn: (() => void) | null) => {
    newPassageRef.current = fn;
  }, []);

  return (
    <div className="mx-auto flex min-h-screen max-w-5xl flex-col gap-8 px-4 py-5 sm:px-6 sm:py-8">
      <Header
        page={page}
        onNavigate={navigate}
        sound={settings.sound}
        theme={settings.theme}
        onToggleSound={() => updateSettings({ sound: !settings.sound })}
        onToggleTheme={() => updateSettings({ theme: settings.theme === 'dark' ? 'light' : 'dark' })}
        onLogoClick={() => newPassageRef.current?.()}
      />

      {page === 'letters' ? (
        <ErrorBoundary label="letter practice">
          <LetterPracticePage sound={settings.sound} registerNewPassage={registerNewPassage} onBack={() => navigate('test')} />
        </ErrorBoundary>
      ) : (
        <TypingTestPage
          settings={settings}
          updateSettings={updateSettings}
          registerNewPassage={registerNewPassage}
          onOpenLetters={() => navigate('letters')}
        />
      )}

      <footer className="pb-2 text-center text-xs text-sub">
        FastType · results are stored only in your browser · no account needed
      </footer>
    </div>
  );
}
