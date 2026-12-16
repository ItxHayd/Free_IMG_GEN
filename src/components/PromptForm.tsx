import { useId } from "react";
import { Button } from "./Button";
import { MIN_PROMPT_LENGTH } from "../lib/api";
import { useGeneration } from "../context/GenerationProvider";
import { cn } from "../utils/cn";

type Props = {
  busy: boolean;
  /** True while the server window is used up — the button stays visible and explains itself. */
  blocked?: boolean;
  onGenerate: () => void;
};

/**
 * Each chip appends real wording to the prompt, so the composer only ever offers
 * controls it can actually honour. Aspect and model are fixed by the backend and are
 * stated as facts rather than faked with selects.
 */
const presets = [
  { label: "Photoreal", text: "photorealistic, 85mm lens, natural light" },
  { label: "Editorial", text: "editorial illustration, flat shapes, limited palette" },
  { label: "Cinematic", text: "cinematic lighting, shallow depth of field, warm rim light" },
  { label: "Isometric", text: "isometric 3D render, soft studio lighting, clean background" },
  { label: "Ink", text: "pen and ink drawing, cross-hatching, high contrast" },
];

const PromptForm = ({ busy, blocked = false, onGenerate }: Props) => {
  const textareaId = useId();
  const { prompt, setPrompt } = useGeneration();

  const trimmed = prompt.trim();
  const short = trimmed.length > 0 && trimmed.length < MIN_PROMPT_LENGTH;
  const canSend = trimmed.length >= MIN_PROMPT_LENGTH && !busy && !blocked;

  const togglePreset = (text: string) => {
    if (prompt.includes(text)) {
      setPrompt(
        prompt
          .replace(text, "")
          .replace(/,\s*,/g, ",")
          .replace(/[.,]\s*$/, "")
          .trim(),
      );
      return;
    }
    setPrompt(prompt.trim() ? `${prompt.trim().replace(/[.,]$/, "")}, ${text}` : text);
  };

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        if (canSend) onGenerate();
      }}
      className="panel flex flex-col gap-4 p-5"
    >
      <div className="flex items-baseline justify-between gap-3">
        <label htmlFor={textareaId} className="font-display text-h3 text-ink">
          Describe the image
        </label>
        <span
          className={cn(
            "text-xs tabular-nums transition-colors",
            short ? "text-warning" : "text-ink-muted",
          )}
        >
          {trimmed.length} chars
        </span>
      </div>

      <textarea
        id={textareaId}
        value={prompt}
        onChange={(event) => setPrompt(event.target.value.slice(0, 1000))}
        rows={4}
        spellCheck
        placeholder="A lighthouse on a basalt coast at dusk, one gull in the frame, long exposure on the water"
        aria-describedby={`${textareaId}-help`}
        aria-invalid={short || undefined}
        className={cn(
          "w-full resize-y rounded-control border bg-surface-raised px-4 py-3.5 leading-relaxed text-ink",
          "transition-colors duration-200 placeholder:text-ink-muted",
          short ? "border-warning" : "border-line hover:border-line-strong focus:border-iris-500",
        )}
      />

      <p id={`${textareaId}-help`} className="text-sm text-ink-muted">
        {short ? (
          <span className="text-warning">
            {MIN_PROMPT_LENGTH - trimmed.length} more characters before the model has enough to work
            with.
          </span>
        ) : (
          <>
            Subject, setting, light, then style. Specific beats clever — and every image comes back
            square at 1024 × 1024.
          </>
        )}
      </p>

      <fieldset className="flex flex-wrap gap-2 border-t border-line pt-4">
        <legend className="sr-only">Style starters</legend>
        {presets.map((preset) => {
          const active = prompt.includes(preset.text);
          return (
            <button
              key={preset.label}
              type="button"
              onClick={() => togglePreset(preset.text)}
              aria-pressed={active}
              className={cn(
                "h-9 cursor-pointer rounded-full border px-3.5 text-sm font-medium",
                "transition-colors duration-200 active:scale-[.97]",
                active
                  ? "border-iris-500 bg-iris-900 text-iris-200"
                  : "border-line-strong text-ink-muted hover:border-iris-500 hover:text-ink",
              )}
            >
              {active && <span aria-hidden="true">✓ </span>}
              {preset.label}
            </button>
          );
        })}
      </fieldset>

      <div className="flex flex-wrap items-center gap-3 border-t border-line pt-4">
        <Button type="submit" size="lg" disabled={!canSend} className="min-w-[11rem]">
          {busy ? (
            <>
              <BrandSpinner />
              Generating
            </>
          ) : (
            <>
              <svg viewBox="0 0 24 24" fill="none" strokeWidth="1.9" className="size-5 stroke-current">
                <circle cx="12" cy="12" r="8.5" />
                <path d="M12 3.5v5M20.5 9.5l-5.2 1.9M17.5 20l-3.1-4.7M6.5 20l3.1-4.7M3.5 9.5l5.2 1.9" />
              </svg>
              Generate
            </>
          )}
        </Button>

        {blocked ? (
          <p className="text-sm text-warning">Waiting on the rate-limit window to clear.</p>
        ) : short ? (
          <p className="text-sm text-ink-muted">Adds detail first, then the lens can fire.</p>
        ) : (
          <p className="text-sm text-ink-muted">Counts against your daily allowance.</p>
        )}
      </div>
    </form>
  );
};

const BrandSpinner = () => (
  <svg viewBox="0 0 24 24" aria-hidden="true" className="animate-iris size-5">
    <circle
      cx="12"
      cy="12"
      r="9"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeDasharray="34 12"
      strokeLinecap="round"
    />
  </svg>
);

export default PromptForm;
