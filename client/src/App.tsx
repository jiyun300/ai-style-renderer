import { useState } from "react";
import { Palette, Layers, ImagePlus } from "lucide-react";
import StyleAnalyzer from "./components/analyzer/StyleAnalyzer";
import StyleGenerator from "./components/generator/StyleGenerator";
import ImageCreator from "./components/generator/ImageCreator";
import type { AnalysisResult } from "./types";
import clsx from "clsx";

type Tab = "analyzer" | "creator" | "generator";

function App() {
  const [tab, setTab] = useState<Tab>("analyzer");
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [pendingImages, setPendingImages] = useState<string[]>([]);

  const handleStyleAnalyzed = (result: AnalysisResult) => {
    setAnalysisResult(result);
  };

  const handleGoToUnifier = () => {
    setTab("generator");
  };

  const handleSendToUnifier = (imageUrl: string) => {
    setPendingImages((prev) => [...prev, imageUrl]);
    setTab("generator");
  };

  const handlePresetSelected = (preset: { stylePrompt: string; breakdown: AnalysisResult["breakdown"] }) => {
    setAnalysisResult({
      stylePrompt: preset.stylePrompt,
      breakdown: preset.breakdown,
    });
  };

  return (
    <div className="min-h-screen bg-surface-50">
      {/* Header */}
      <header className="border-b border-surface-200 bg-white/80 backdrop-blur-sm sticky top-0 z-10">
        <div className="mx-auto max-w-2xl px-4 py-4">
          <h1 className="text-lg font-bold text-surface-900 tracking-tight">
            Style Renderer
          </h1>
          <p className="text-xs text-surface-400 mt-0.5">
            Create, extract & unify rendering styles with AI
          </p>
        </div>
      </header>

      {/* Tab Navigation */}
      <div className="mx-auto max-w-2xl px-4 pt-6">
        <div className="inline-flex w-full rounded-xl bg-surface-100 p-1">
          <button
            onClick={() => setTab("analyzer")}
            className={clsx(
              "flex-1 inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all",
              tab === "analyzer"
                ? "bg-white text-surface-800 shadow-sm"
                : "text-surface-500 hover:text-surface-700"
            )}
          >
            <Palette size={16} />
            Analyzer
          </button>
          <button
            onClick={() => setTab("creator")}
            className={clsx(
              "flex-1 inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all",
              tab === "creator"
                ? "bg-white text-surface-800 shadow-sm"
                : "text-surface-500 hover:text-surface-700"
            )}
          >
            <ImagePlus size={16} />
            Creator
          </button>
          <button
            onClick={() => setTab("generator")}
            className={clsx(
              "flex-1 inline-flex items-center justify-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-all",
              tab === "generator"
                ? "bg-white text-surface-800 shadow-sm"
                : "text-surface-500 hover:text-surface-700"
            )}
          >
            <Layers size={16} />
            Unifier
          </button>
        </div>
      </div>

      {/* Content - both rendered, hidden with CSS to preserve state */}
      <main className="mx-auto max-w-2xl px-4 py-6 pb-20">
        <div className={tab === "analyzer" ? "" : "hidden"}>
          <StyleAnalyzer onStyleAnalyzed={handleStyleAnalyzed} onGoToUnifier={handleGoToUnifier} />
        </div>
        <div className={tab === "creator" ? "" : "hidden"}>
          <ImageCreator onSendToUnifier={handleSendToUnifier} />
        </div>
        <div className={tab === "generator" ? "" : "hidden"}>
          <StyleGenerator
            analysisResult={analysisResult}
            pendingImages={pendingImages}
            onClearPendingImages={() => setPendingImages([])}
            onPresetSelected={handlePresetSelected}
          />
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-surface-200 bg-white">
        <div className="mx-auto max-w-2xl px-4 py-4 text-center">
          <p className="text-xs text-surface-400">
            Powered by Gemini Vision & Image Generation
          </p>
        </div>
      </footer>
    </div>
  );
}

export default App;
