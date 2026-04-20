import { useState, useEffect } from "react";
import { Bookmark, Plus, Trash2, Check } from "lucide-react";
import { getPresets, savePreset, deletePreset } from "../../services/api";
import type { AnalysisResult, StylePreset } from "../../types";

interface Props {
  analysisResult: AnalysisResult | null;
  onSelectPreset: (preset: StylePreset) => void;
}

export default function StylePresets({ analysisResult, onSelectPreset }: Props) {
  const [presets, setPresets] = useState<StylePreset[]>([]);
  const [saving, setSaving] = useState(false);
  const [presetName, setPresetName] = useState("");
  const [showSaveForm, setShowSaveForm] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    getPresets().then(setPresets).catch(() => {});
  }, []);

  const handleSave = async () => {
    if (!presetName.trim() || !analysisResult) return;
    setSaving(true);
    try {
      const preset = await savePreset(
        presetName.trim(),
        analysisResult.stylePrompt,
        analysisResult.breakdown
      );
      setPresets((prev) => [...prev, preset]);
      setPresetName("");
      setShowSaveForm(false);
    } catch {
      // silently fail
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: string) => {
    try {
      await deletePreset(id);
      setPresets((prev) => prev.filter((p) => p.id !== id));
      if (selectedId === id) setSelectedId(null);
    } catch {
      // silently fail
    }
  };

  const handleSelect = (preset: StylePreset) => {
    setSelectedId(preset.id);
    onSelectPreset(preset);
  };

  return (
    <div className="space-y-3">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Bookmark size={14} className="text-surface-500" />
          <p className="text-xs font-medium text-surface-500">Style Presets</p>
        </div>
        {analysisResult && (
          <button
            onClick={() => setShowSaveForm(!showSaveForm)}
            className="inline-flex items-center gap-1 rounded-lg border border-surface-200 px-2 py-1 text-xs text-surface-600 hover:bg-surface-50 transition-all"
          >
            <Plus size={12} />
            Save current
          </button>
        )}
      </div>

      {showSaveForm && (
        <div className="flex gap-2">
          <input
            type="text"
            value={presetName}
            onChange={(e) => setPresetName(e.target.value)}
            onKeyDown={(e) => e.key === "Enter" && handleSave()}
            placeholder="Preset name..."
            className="flex-1 rounded-lg border border-surface-200 px-3 py-1.5 text-xs text-surface-800 placeholder:text-surface-400 focus:border-primary-400 focus:outline-none"
            autoFocus
          />
          <button
            onClick={handleSave}
            disabled={!presetName.trim() || saving}
            className="rounded-lg bg-primary-500 px-3 py-1.5 text-xs font-medium text-white hover:bg-primary-600 disabled:opacity-40"
          >
            Save
          </button>
        </div>
      )}

      {presets.length === 0 ? (
        <p className="text-xs text-surface-400 py-2">
          No saved presets yet. Analyze a style and save it here for reuse.
        </p>
      ) : (
        <div className="space-y-1.5 max-h-48 overflow-y-auto">
          {presets.map((preset) => (
            <div
              key={preset.id}
              onClick={() => handleSelect(preset)}
              className={`flex items-center justify-between rounded-xl px-3 py-2.5 text-left cursor-pointer transition-all ${
                selectedId === preset.id
                  ? "bg-primary-50 border border-primary-200"
                  : "bg-surface-50 border border-transparent hover:border-surface-200"
              }`}
            >
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  {selectedId === preset.id && (
                    <Check size={12} className="text-primary-500 shrink-0" />
                  )}
                  <p className="text-xs font-medium text-surface-700 truncate">
                    {preset.name}
                  </p>
                </div>
                <p className="text-xs text-surface-400 truncate mt-0.5">
                  {preset.stylePrompt}
                </p>
              </div>
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  handleDelete(preset.id);
                }}
                className="ml-2 rounded-md p-1 text-surface-400 hover:text-red-500 hover:bg-red-50 transition-all shrink-0"
              >
                <Trash2 size={12} />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
