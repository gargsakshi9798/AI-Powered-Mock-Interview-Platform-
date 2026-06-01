import { useState, useRef } from "react";
import { Search, X, Plus, Sparkles, Loader2 } from "lucide-react";

export default function TopicSelector({
  selected,
  onChange,
  onGenerate,
  generating,
  suggestedTopics = [],   // passed from parent based on practice type
  practiceTypeLabel = "", // e.g. "Topic-Based Practice"
}) {
  const [inputVal,    setInputVal]    = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const inputRef = useRef(null);

  // Filter suggestions based on what user typed
  const filtered = inputVal.trim().length > 0
    ? suggestedTopics.filter(
        (t) => t.toLowerCase().includes(inputVal.toLowerCase()) && t !== selected
      )
    : suggestedTopics.filter((t) => t !== selected);

  function handleSelect(topic) {
    onChange(topic);
    setInputVal("");
    setShowDropdown(false);
  }

  function handleCustomSubmit(e) {
    e.preventDefault();
    const val = inputVal.trim();
    if (!val) return;
    onChange(val);
    setInputVal("");
    setShowDropdown(false);
  }

  function handleGenerate() {
    const topic = inputVal.trim() || selected;
    if (topic && onGenerate) onGenerate(topic);
  }

  const isCustomTopic = selected && !suggestedTopics.includes(selected);

  return (
    <div>
      {/* Header */}
      <div className="mb-3 flex items-center justify-between">
        <div>
          <h2 className="font-bold text-slate-900">Choose a Topic</h2>
          {practiceTypeLabel && (
            <p className="mt-0.5 text-xs text-slate-400">
              Showing topics for <span className="font-semibold text-slate-600">{practiceTypeLabel}</span>
            </p>
          )}
        </div>
        {selected && (
          <span className="flex items-center gap-1.5 rounded-full bg-blue-50 px-3 py-1 text-xs font-semibold text-blue-700">
            <span className="h-1.5 w-1.5 rounded-full bg-blue-500" />
            {selected}
          </span>
        )}
      </div>

      {/* ── Input row ─────────────────────────────────────────────────── */}
      <div className="relative mb-4">
        <form onSubmit={handleCustomSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              ref={inputRef}
              value={inputVal}
              onChange={(e) => { setInputVal(e.target.value); setShowDropdown(true); }}
              onFocus={() => setShowDropdown(true)}
              onBlur={() => setTimeout(() => setShowDropdown(false), 150)}
              placeholder={`Type any topic… e.g. ${suggestedTopics[0] || "React Hooks"}`}
              className="w-full rounded-xl border border-slate-200 bg-white py-2.5 pl-9 pr-9 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100"
            />
            {inputVal && (
              <button
                type="button"
                onClick={() => { setInputVal(""); inputRef.current?.focus(); }}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
              >
                <X size={13} />
              </button>
            )}
          </div>

          {/* Set custom topic */}
          <button
            type="submit"
            disabled={!inputVal.trim()}
            title="Set as topic"
            className="flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3.5 py-2.5 text-sm font-semibold text-slate-600 transition hover:bg-slate-50 disabled:opacity-40"
          >
            <Plus size={14} /> Set
          </button>

          {/* Gemini generate */}
          <button
            type="button"
            onClick={handleGenerate}
            disabled={generating || (!inputVal.trim() && !selected)}
            title="Generate question with Gemini"
            className="flex items-center gap-1.5 rounded-xl bg-violet-600 px-3.5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-700 active:scale-95 disabled:opacity-50"
          >
            {generating
              ? <Loader2 size={14} className="animate-spin" />
              : <Sparkles size={14} />
            }
            Generate
          </button>
        </form>

        {/* Dropdown */}
        {showDropdown && filtered.length > 0 && (
          <div className="absolute left-0 right-0 top-full z-20 mt-1 max-h-52 overflow-y-auto rounded-xl border border-slate-200 bg-white shadow-lg">
            {filtered.slice(0, 10).map((t) => (
              <button
                key={t}
                onMouseDown={() => handleSelect(t)}
                className="flex w-full items-center gap-2 px-4 py-2.5 text-left text-sm text-slate-700 transition hover:bg-blue-50 hover:text-blue-700"
              >
                <Search size={12} className="shrink-0 text-slate-400" />
                {t}
              </button>
            ))}
            {/* Custom topic option */}
            {inputVal.trim() &&
              !suggestedTopics.some((t) => t.toLowerCase() === inputVal.toLowerCase()) && (
              <button
                onMouseDown={() => handleSelect(inputVal.trim())}
                className="flex w-full items-center gap-2 border-t border-slate-100 px-4 py-2.5 text-left text-sm font-semibold text-violet-600 transition hover:bg-violet-50"
              >
                <Plus size={12} className="shrink-0" />
                Use &quot;{inputVal.trim()}&quot; as custom topic
              </button>
            )}
          </div>
        )}
      </div>

      {/* ── Topic chips ───────────────────────────────────────────────── */}
      {suggestedTopics.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {suggestedTopics.map((topic) => {
            const isActive = selected === topic;
            return (
              <button
                key={topic}
                onClick={() => handleSelect(topic)}
                className={`rounded-xl border px-3 py-1.5 text-sm font-semibold transition-all duration-150 ${
                  isActive
                    ? "border-blue-600 bg-blue-600 text-white shadow-sm"
                    : "border-slate-200 bg-white text-slate-600 hover:border-blue-300 hover:bg-blue-50 hover:text-blue-700"
                }`}
              >
                {topic}
              </button>
            );
          })}
        </div>
      )}

      {/* Custom topic badge */}
      {isCustomTopic && (
        <div className="mt-3 flex items-center gap-2">
          <span className="flex items-center gap-1.5 rounded-xl border border-violet-200 bg-violet-50 px-3 py-1.5 text-sm font-semibold text-violet-700">
            <Sparkles size={13} /> Custom: {selected}
          </span>
          <button
            onClick={() => onChange(suggestedTopics[0] || "")}
            className="text-xs text-slate-400 hover:text-slate-600"
          >
            Clear
          </button>
        </div>
      )}
    </div>
  );
}
