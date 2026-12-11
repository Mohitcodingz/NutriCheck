import { useEffect, useState } from "react";

const STATUS_STEPS = [
  "Sending food to Gemini...",
  "Estimating portions & protein...",
  "Crunching final macros...",
];

export default function App() {
  const [food, setFood] = useState("");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);
  const [stepIndex, setStepIndex] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!loading) {
      setStepIndex(0);
      setElapsed(0);
      return;
    }

    const start = Date.now();
    const timer = setInterval(() => {
      const seconds = (Date.now() - start) / 1000;
      setElapsed(seconds);
      if (seconds > 1.8) setStepIndex(2);
      else if (seconds > 0.7) setStepIndex(1);
    }, 100);

    return () => clearInterval(timer);
  }, [loading]);

  const handleAnalyze = async (e) => {
    e.preventDefault();
    if (!food.trim() || loading) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/nutrition", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ food: food.trim() }),
      });

      const rawText = await res.text();
      let data = {};
      try {
        data = rawText ? JSON.parse(rawText) : {};
      } catch {
        throw new Error(`Server returned ${res.status} (not JSON)`);
      }

      if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
      setResult(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-zinc-950 text-zinc-100 flex items-center justify-center p-4">
      <div className="w-full max-w-md space-y-4">
        <form onSubmit={handleAnalyze} className="flex gap-2">
          <input
            type="text"
            value={food}
            onChange={(e) => setFood(e.target.value)}
            disabled={loading}
            placeholder="e.g. 5 eggs, 5 seekh kababs..."
            className="flex-1 rounded-xl bg-zinc-900 border border-zinc-800 px-4 py-3 text-sm text-white placeholder-zinc-500 focus:outline-none focus:border-emerald-500 disabled:opacity-60"
          />
          <button
            type="submit"
            disabled={loading}
            className="rounded-xl bg-emerald-500 px-5 py-3 text-sm font-semibold text-zinc-950 hover:bg-emerald-400 disabled:opacity-70 transition flex items-center justify-center min-w-[72px]"
          >
            {loading ? (
              <span className="h-4 w-4 rounded-full border-2 border-zinc-950 border-t-transparent animate-spin" />
            ) : (
              "Go"
            )}
          </button>
        </form>

        {loading && (
          <div className="flex items-center justify-between rounded-xl bg-zinc-900/90 border border-emerald-500/30 px-4 py-2.5 text-xs text-emerald-400">
            <div className="flex items-center gap-2.5">
              <span className="h-2 w-2 rounded-full bg-emerald-400 animate-ping" />
              <span>{STATUS_STEPS[stepIndex]}</span>
            </div>
            <span className="font-mono text-zinc-400">{elapsed.toFixed(1)}s</span>
          </div>
        )}

        {error && <p className="text-sm text-red-400 text-center">{error}</p>}

        {result && (
          <div
            className={`rounded-2xl bg-zinc-900 border border-zinc-800 p-5 space-y-4 transition-opacity duration-200 ${
              loading ? "opacity-40 pointer-events-none" : "opacity-100"
            }`}
          >
            <div className="grid grid-cols-2 gap-3 text-center">
              <div className="rounded-xl bg-zinc-950 p-4 border border-zinc-800/80">
                <p className="text-xs uppercase tracking-wider text-zinc-400">Calories</p>
                <p className="text-3xl font-bold text-white mt-1">
                  {Math.round(result.totalCalories)}{" "}
                  <span className="text-sm font-normal text-zinc-400">kcal</span>
                </p>
              </div>
              <div className="rounded-xl bg-zinc-950 p-4 border border-zinc-800/80">
                <p className="text-xs uppercase tracking-wider text-zinc-400">Protein</p>
                <p className="text-3xl font-bold text-emerald-400 mt-1">
                  {Math.round(result.totalProtein)}{" "}
                  <span className="text-sm font-normal text-zinc-400">g</span>
                </p>
              </div>
            </div>

            {result.items?.length > 1 && (
              <div className="border-t border-zinc-800 pt-3 space-y-2">
                {result.items.map((item, idx) => (
                  <div key={idx} className="flex justify-between text-sm text-zinc-300">
                    <span>{item.name}</span>
                    <span className="text-zinc-400">
                      {Math.round(item.calories)} kcal ·{" "}
                      <strong className="text-emerald-400">{Math.round(item.protein)}g</strong>
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}