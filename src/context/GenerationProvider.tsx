import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";

export type GeneratedImage = {
  id: string;
  url: string;
  prompt: string;
  width: number;
  height: number;
  bytes: number;
  createdAt: number;
};

type GenerationValue = {
  images: GeneratedImage[];
  /** The image the composer is currently showing, or null to show the empty state. */
  active: GeneratedImage | null;
  prompt: string;
  setPrompt: (value: string) => void;
  addImage: (asset: { url: string; prompt: string; blob: Blob }) => Promise<GeneratedImage>;
  removeImage: (id: string) => void;
  clear: () => void;
  /** Loads a past image back into the composer for a second take. */
  reuse: (image: GeneratedImage) => void;
};

const GenerationContext = createContext<GenerationValue | undefined>(undefined);

type Props = { children: ReactNode };

/**
 * Session-scoped history. It lives in memory only — nothing is persisted to the
 * database, so the copy everywhere says "this session", never "your gallery".
 */
export const GenerationProvider = ({ children }: Props) => {
  const [images, setImages] = useState<GeneratedImage[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [prompt, setPrompt] = useState("");
  const liveUrls = useRef(new Set<string>());

  // Object URLs outlive the component that made them unless revoked.
  useEffect(() => {
    const urls = liveUrls.current;
    return () => {
      urls.forEach((url) => URL.revokeObjectURL(url));
      urls.clear();
    };
  }, []);

  const addImage = useCallback(
    async ({ url, prompt: source, blob }: { url: string; prompt: string; blob: Blob }) => {
      const size = await measure(url);
      const image: GeneratedImage = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
        url,
        prompt: source,
        width: size.width,
        height: size.height,
        bytes: blob.size,
        createdAt: Date.now(),
      };

      liveUrls.current.add(url);
      setImages((current) => {
        const next = [image, ...current];
        // Anything pushed out of the window is no longer reachable, so release it.
        next.slice(MAX_SESSION_IMAGES).forEach((dropped) => {
          URL.revokeObjectURL(dropped.url);
          liveUrls.current.delete(dropped.url);
        });
        return next.slice(0, MAX_SESSION_IMAGES);
      });
      setActiveId(image.id);
      return image;
    },
    [],
  );

  const removeImage = useCallback((id: string) => {
    setImages((current) => {
      const target = current.find((image) => image.id === id);
      if (target) {
        URL.revokeObjectURL(target.url);
        liveUrls.current.delete(target.url);
      }
      return current.filter((image) => image.id !== id);
    });
    setActiveId((current) => (current === id ? null : current));
  }, []);

  const clear = useCallback(() => {
    setImages((current) => {
      current.forEach((image) => {
        URL.revokeObjectURL(image.url);
        liveUrls.current.delete(image.url);
      });
      return [];
    });
    setActiveId(null);
  }, []);

  const reuse = useCallback((image: GeneratedImage) => {
    setPrompt(image.prompt);
  }, []);

  const active = images.find((image) => image.id === activeId) ?? null;

  const value = useMemo(
    () => ({ images, active, prompt, setPrompt, addImage, removeImage, clear, reuse }),
    [images, active, prompt, addImage, removeImage, clear, reuse],
  );

  return <GenerationContext.Provider value={value}>{children}</GenerationContext.Provider>;
};

export const MAX_SESSION_IMAGES = 24;

export const useGeneration = () => {
  const context = useContext(GenerationContext);
  if (!context) throw new Error("useGeneration must be used within GenerationProvider");
  return context;
};

function measure(url: string): Promise<{ width: number; height: number }> {
  return new Promise((resolve) => {
    const img = new Image();
    img.onload = () => resolve({ width: img.naturalWidth, height: img.naturalHeight });
    // A decode failure should not block the history entry.
    img.onerror = () => resolve({ width: 0, height: 0 });
    img.src = url;
  });
}
