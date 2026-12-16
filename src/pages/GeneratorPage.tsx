import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { toast } from "sonner";
import PromptForm from "../components/PromptForm";
import ImageStage from "../components/ImageStage";
import RateLimitedUI from "../components/RateLimitedUI";
import { useGeneration } from "../context/GenerationProvider";
import { useRateLimit } from "../context/RateLimitProvider";
import { generateImage, toApiFailure } from "../lib/api";

const FREE_DAILY_IMAGES = 30;

/**
 * The studio. Kept to one screen: prompt on the left, the framed result on the right,
 * with the rate-limit notice replacing the result rather than covering the composer.
 */
const GeneratorPage = () => {
  const { prompt, addImage, active } = useGeneration();
  const { isRateLimited, trip, reset } = useRateLimit();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const status = useMemo(() => {
    if (busy) return "generating" as const;
    if (error) return "error" as const;
    if (active) return "ready" as const;
    return "idle" as const;
  }, [busy, error, active]);

  const generate = async () => {
    const source = prompt.trim();
    setError(null);
    setBusy(true);

    try {
      const asset = await generateImage(source);
      await addImage({ ...asset, prompt: source });
      reset();
      toast.success("Image ready", { description: "Download it before you close the tab." });
    } catch (cause) {
      const failure = await toApiFailure(cause);

      if (failure.status === 429) {
        trip(failure.rateLimit?.retryAfter ?? 60);
        toast.error("Rate limit reached", { description: failure.message });
      } else {
        setError(failure.message);
        // An unreachable server is already spelled out in the stage; no toast pile-on.
        if (!failure.isOffline) toast.error("Generation failed", { description: failure.message });
      }
      // The prompt stays put so the next attempt is one click away.
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-[78rem] flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-x-6 gap-y-3">
        <div>
          <p className="text-kicker uppercase text-iris-300">Studio</p>
          <h1 className="mt-1.5 font-display text-h2 text-ink">Make the next image</h1>
          <p className="measure mt-2 text-ink-muted">
            Anything you generate this session is listed in{" "}
            <Link to="/history" className="text-iris-200 underline decoration-iris-500/50 underline-offset-4 hover:decoration-iris-400">
              History
            </Link>
            . Nothing is uploaded anywhere except the model itself.
          </p>
        </div>

        <p className="rounded-full border border-line bg-surface-raised/60 px-3.5 py-1.5 text-sm text-ink-muted">
          Free plan · <span className="font-semibold tabular-nums text-ink">{FREE_DAILY_IMAGES}</span>{" "}
          images a day
        </p>
      </div>

      <div className="grid items-start gap-5 xl:grid-cols-[minmax(0,1fr)_minmax(0,1.05fr)]">
        <PromptForm busy={busy} blocked={isRateLimited} onGenerate={generate} />

        <div className="flex flex-col gap-4 xl:sticky xl:top-8">
          {isRateLimited ? <RateLimitedUI /> : null}
          <ImageStage
            status={status}
            image={active}
            error={error}
            onRetry={() => void generate()}
          />
        </div>
      </div>
    </div>
  );
};

export default GeneratorPage;
