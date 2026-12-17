export default function Instructions() {
  return (
    <section id="help" aria-labelledby="help-title" className="scroll-mt-6">
      <h2 id="help-title" className="mb-3 text-lg text-main">
        How to use FastType
      </h2>
      <div className="grid gap-3 text-sm text-sub sm:grid-cols-2">
        <ol className="list-decimal space-y-1.5 rounded-lg bg-surface py-3 pl-8 pr-4">
          <li>Pick a mode, a test type (time or words), a length and a difficulty in the bar at the top.</li>
          <li>Start typing. The timer starts with your first keystroke, no clicking needed.</li>
          <li>
            Correct characters turn <span className="text-correct">green</span>, mistakes turn{' '}
            <span className="text-error">red</span>. Mistakes are never corrected for you; use backspace if you want to fix them.
          </li>
          <li>When the time runs out or you finish the words, your results appear and are saved in this browser.</li>
        </ol>
        <div className="space-y-2 rounded-lg bg-surface px-4 py-3">
          <p>
            <span className="text-main">Modes:</span> <em>abc</em> is lowercase words only. <em>punctuation</em> adds{' '}
            <code className="text-main">, . ? ! &apos; : ;</code>. <em>capitals</em> trains Shift and Caps Lock with sentences,
            names and acronyms.
          </p>
          <p>
            <span className="text-main">Scores:</span> WPM = (correct characters ÷ 5) ÷ minutes. Accuracy = correct ÷ total
            characters typed. Mistakes you fixed with backspace still count as typed.
          </p>
          <p>
            <span className="text-main">Shortcuts:</span> <kbd className="rounded bg-raised px-1 text-main">tab</kbd> restart ·{' '}
            <kbd className="rounded bg-raised px-1 text-main">esc</kbd> new passage ·{' '}
            <kbd className="rounded bg-raised px-1 text-main">enter</kbd> try again on the results screen
          </p>
        </div>
      </div>
    </section>
  );
}
