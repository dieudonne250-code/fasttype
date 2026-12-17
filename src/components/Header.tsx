import type { Theme } from '../lib/types';

export type Page = 'test' | 'letters';

interface Props {
  page: Page;
  onNavigate: (page: Page) => void;
  sound: boolean;
  theme: Theme;
  onToggleSound: () => void;
  onToggleTheme: () => void;
  onLogoClick: () => void;
}

const iconBtn =
  'flex h-9 w-8 items-center justify-center rounded-md text-sub sm:w-9 transition-colors hover:text-main focus-visible:outline-2 focus-visible:outline-accent';

export default function Header({ page, onNavigate, sound, theme, onToggleSound, onToggleTheme, onLogoClick }: Props) {
  return (
    <header className="flex flex-wrap items-center justify-between gap-x-3 gap-y-2">
      <button
        type="button"
        onClick={onLogoClick}
        className="group flex items-center gap-2 rounded-md focus-visible:outline-2 focus-visible:outline-accent"
        title="New test"
      >
        <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-accent text-sm font-bold text-accent-ink">ft</span>
        <span className="text-xl font-semibold tracking-tight text-main sm:text-2xl">
          fast<span className="text-accent">type</span>
        </span>
      </button>

      <nav className="ml-auto flex items-center sm:gap-1" aria-label="Main">
        {page === 'test' ? (
          <>
            <a
              href="#/letters"
              onClick={(e) => {
                e.preventDefault();
                onNavigate('letters');
              }}
              className={`${iconBtn} w-auto sm:w-auto gap-1.5 px-1.5 text-xs sm:px-2`}
              title="Practise a specific letter"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-accent" aria-hidden="true" />
              <span>
                <span className="hidden sm:inline">letter practice</span>
                <span className="sm:hidden">letters</span>
              </span>
            </a>
            <a href="#stats" className={`${iconBtn} w-auto sm:w-auto px-1.5 text-xs sm:px-2`}>
              stats
            </a>
            <a href="#help" className={`${iconBtn} w-auto sm:w-auto px-1.5 text-xs sm:px-2`}>
              help
            </a>
          </>
        ) : (
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              onNavigate('test');
            }}
            className={`${iconBtn} w-auto sm:w-auto px-2 text-xs`}
          >
            ← typing test
          </a>
        )}
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={onToggleSound}
          className={iconBtn}
          aria-pressed={sound}
          aria-label={sound ? 'Turn typing sound off' : 'Turn typing sound on'}
          title={sound ? 'Sound on' : 'Sound off'}
        >
          {sound ? (
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M11 5 6 9H2v6h4l5 4V5z" />
              <path d="M15.5 8.5a5 5 0 0 1 0 7M19 5a10 10 0 0 1 0 14" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M11 5 6 9H2v6h4l5 4V5z" />
              <path d="m22 9-6 6M16 9l6 6" />
            </svg>
          )}
        </button>
        <button
          type="button"
          onMouseDown={(e) => e.preventDefault()}
          onClick={onToggleTheme}
          className={iconBtn}
          aria-label={theme === 'dark' ? 'Switch to light theme' : 'Switch to dark theme'}
          title={theme === 'dark' ? 'Light theme' : 'Dark theme'}
        >
          {theme === 'dark' ? (
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <circle cx="12" cy="12" r="4" />
              <path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z" />
            </svg>
          )}
        </button>
      </nav>
    </header>
  );
}
