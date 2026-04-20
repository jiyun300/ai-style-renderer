import { useState } from "react";
import { ImagePlus, Download, ArrowRight } from "lucide-react";
import ImageDropzone from "../shared/ImageDropzone";
import LoadingSpinner from "../shared/LoadingSpinner";
import { generateFromText } from "../../services/api";
import type { TextToImageResult } from "../../types";

interface Props {
  onSendToUnifier: (imageUrl: string) => void;
}

export default function ImageCreator({ onSendToUnifier }: Props) {
  const [prompt, setPrompt] = useState("");
  const [referenceImage, setReferenceImage] = useState<File | null>(null);
  const [results, setResults] = useState<TextToImageResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!prompt.trim()) return;
    setLoading(true);
    setError(null);
    try {
      const data = await generateFromText(prompt.trim(), referenceImage ?? undefined);
      setResults((prev) => [data, ...prev]);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Generation failed");
    } finally {
      setLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleGenerate();
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-semibold text-surface-800">
          Image Creator
        </h2>
        <p className="mt-1 text-sm text-surface-500">
          Generate images from text, then send them to Style Unifier
        </p>
      </div>

      <div className="space-y-3">
        <div>
          <p className="mb-2 text-xs font-medium text-surface-500">Reference image (optional)</p>
          <ImageDropzone
            label="Add a reference image for style/composition guidance"
            onImageSelect={setReferenceImage}
            currentImage={referenceImage}
            onClear={() => setReferenceImage(null)}
          />
        </div>

        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder="Describe the image you want to create... (e.g., A cat sitting on a red sofa in a cozy living room)"
          rows={3}
          className="w-full rounded-xl border border-surface-200 bg-white px-4 py-3 text-sm text-surface-800 placeholder:text-surface-400 focus:border-primary-400 focus:outline-none focus:ring-2 focus:ring-primary-100 resize-none"
        />

        <button
          onClick={handleGenerate}
          disabled={!prompt.trim() || loading}
          className="w-full rounded-xl bg-primary-500 px-6 py-3 text-sm font-semibold text-white transition-all hover:bg-primary-600 active:scale-[0.98] disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <span className="inline-flex items-center gap-2">
            <ImagePlus size={16} />
            Generate Image
          </span>
        </button>
      </div>

      {loading && <LoadingSpinner message="Generating image... This may take 15-30 seconds" />}

      {error && (
        <div className="rounded-xl bg-red-50 p-4 text-sm text-red-600">
          {error}
        </div>
      )}

      {results.length > 0 && (
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-surface-700">
            Generated ({results.length})
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            {results.map((r, i) => (
              <div
                key={i}
                className="rounded-2xl border border-surface-200 bg-white p-4 space-y-3"
              >
                <img
                  src={r.imageUrl}
                  alt={`Generated ${i + 1}`}
                  className="w-full rounded-xl"
                />
                <p className="text-xs text-surface-400 line-clamp-2">
                  {r.promptUsed}
                </p>
                <div className="flex gap-2">
                  <a
                    href={r.imageUrl}
                    download={`created-${i + 1}.png`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-surface-200 px-3 py-1.5 text-xs font-medium text-surface-600 hover:bg-surface-50 transition-all"
                  >
                    <Download size={14} />
                    Download
                  </a>
                  <button
                    onClick={() => onSendToUnifier(r.imageUrl)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-primary-200 bg-primary-50 px-3 py-1.5 text-xs font-semibold text-primary-600 hover:bg-primary-100 transition-all"
                  >
                    <ArrowRight size={14} />
                    Send to Unifier
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
