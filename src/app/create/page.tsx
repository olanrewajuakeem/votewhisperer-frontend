"use client";
import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Mic2, Music2, Sparkles, ChevronRight, RotateCcw, Tag } from "lucide-react";
import Header from "@/components/layout/Header";
import MusicPlayer from "@/components/create/MusicPlayer";
import Card from "@/components/ui/Card";
import Button from "@/components/ui/Button";
import Badge from "@/components/ui/Badge";
import { api, type LyricsResponse, type MusicResponse } from "@/lib/api";

const STYLE_OPTIONS = [
  "Dance", "Electronic", "Hip-Hop", "Pop", "R&B", "Trap", "Afrobeats",
  "House", "Phonk", "Drill", "Lo-fi", "Synthwave",
];

export default function CreatePage() {
  const [theme,   setTheme]   = useState("");
  const [styles,  setStyles]  = useState<string[]>(["Dance", "Electronic"]);
  const [lyrics,  setLyrics]  = useState<LyricsResponse | null>(null);
  const [music,   setMusic]   = useState<MusicResponse | null>(null);
  const [step,    setStep]    = useState<"input" | "lyrics" | "music">("input");
  const [genLyrics, setGenLyrics] = useState(false);
  const [genMusic,  setGenMusic]  = useState(false);
  const [error,   setError]   = useState<string | null>(null);

  const toggleStyle = (s: string) =>
    setStyles(prev =>
      prev.includes(s) ? prev.filter(x => x !== s) : prev.length < 3 ? [...prev, s] : prev
    );

  const generateLyrics = async () => {
    if (!theme.trim()) return;
    setGenLyrics(true);
    setError(null);
    try {
      const res = await api.lyrics(theme, styles);
      setLyrics(res);
      setStep("lyrics");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Lyrics generation failed");
    } finally {
      setGenLyrics(false);
    }
  };

  const generateMusic = async () => {
    setGenMusic(true);
    setError(null);
    try {
      const res = await api.music(styles, lyrics?.lyrics, theme);
      setMusic(res);
      setStep("music");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Music generation failed");
    } finally {
      setGenMusic(false);
    }
  };

  const reset = () => {
    setTheme("");
    setStyles(["Dance", "Electronic"]);
    setLyrics(null);
    setMusic(null);
    setStep("input");
    setError(null);
  };

  return (
    <>
      <Header title="Create" subtitle="Generate lyrics + full AI music tracks via Audiera" />

      <main className="page-content space-y-6 max-w-3xl">
        {/* Progress stepper */}
        <div className="flex items-center gap-2">
          {["Theme", "Lyrics", "Music"].map((label, i) => {
            const states = ["input", "lyrics", "music"];
            const done   = states.indexOf(step) > i;
            const active = states[i] === step;
            return (
              <div key={label} className="flex items-center gap-2">
                <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                  done   ? "bg-green-500 text-white" :
                  active ? "bg-gradient-to-br from-purple-700 to-purple-500 text-white shadow-purple-sm" :
                           "bg-gray-100 text-gray-400"
                }`}>
                  {done ? "✓" : i + 1}
                </div>
                <span className={`text-sm font-medium ${active ? "text-purple-700" : done ? "text-gray-600" : "text-gray-400"}`}>
                  {label}
                </span>
                {i < 2 && <ChevronRight size={14} className="text-gray-300 mx-1" />}
              </div>
            );
          })}

          {step !== "input" && (
            <Button variant="ghost" size="sm" icon={<RotateCcw size={12} />} onClick={reset} className="ml-auto">
              Start Over
            </Button>
          )}
        </div>

        {/* STEP 1 — Input */}
        <AnimatePresence mode="wait">
          {step === "input" && (
            <motion.div
              key="input"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="space-y-5"
            >
              <Card>
                <div className="flex items-center gap-2 mb-5">
                  <div className="w-8 h-8 rounded-xl bg-purple-100 flex items-center justify-center">
                    <Mic2 size={15} className="text-purple-600" />
                  </div>
                  <p className="font-bold text-gray-900">Track Theme</p>
                </div>

                <label className="block text-sm font-medium text-gray-700 mb-2">
                  What&apos;s this track about?
                </label>
                <textarea
                  value={theme}
                  onChange={e => setTheme(e.target.value)}
                  placeholder="e.g. late night hustle, neon city vibes, winning against all odds…"
                  rows={3}
                  className="w-full rounded-xl border border-purple-200 px-4 py-3 text-sm text-gray-800 placeholder:text-gray-400 outline-none focus:border-purple-500 focus:ring-2 focus:ring-purple-100 resize-none transition-all"
                />
              </Card>

              <Card>
                <div className="flex items-center gap-2 mb-4">
                  <Tag size={15} className="text-purple-600" />
                  <p className="font-bold text-gray-900 text-sm">Music Styles</p>
                  <span className="text-xs text-gray-400 ml-auto">Pick up to 3</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {STYLE_OPTIONS.map(s => (
                    <button
                      key={s}
                      onClick={() => toggleStyle(s)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-semibold transition-all ${
                        styles.includes(s)
                          ? "bg-gradient-to-r from-purple-700 to-purple-500 text-white shadow-purple-sm"
                          : "bg-gray-50 text-gray-600 border border-gray-200 hover:border-purple-300 hover:text-purple-600"
                      }`}
                    >
                      {s}
                    </button>
                  ))}
                </div>
                <p className="text-xs text-gray-400 mt-3">
                  Selected: {styles.join(", ") || "none"}
                </p>
              </Card>

              {error && (
                <Card className="border-red-200 bg-red-50">
                  <p className="text-sm text-red-600">{error}</p>
                </Card>
              )}

              <Button
                variant="primary"
                size="lg"
                className="w-full"
                loading={genLyrics}
                disabled={!theme.trim() || styles.length === 0}
                icon={<Sparkles size={16} />}
                onClick={generateLyrics}
              >
                Generate Lyrics
              </Button>
            </motion.div>
          )}

          {/* STEP 2 — Lyrics */}
          {step === "lyrics" && lyrics && (
            <motion.div
              key="lyrics"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="space-y-5"
            >
              <Card>
                <div className="flex items-start justify-between mb-4 gap-3">
                  <div>
                    <p className="font-bold text-gray-900">Generated Lyrics</p>
                    <p className="text-xs text-gray-400 mt-0.5">Theme: {lyrics.theme}</p>
                  </div>
                  <div className="flex gap-1 flex-wrap justify-end">
                    {lyrics.styles.map(s => (
                      <Badge key={s} variant="purple" size="sm">{s}</Badge>
                    ))}
                  </div>
                </div>
                <pre className="text-sm text-gray-700 bg-purple-50 rounded-xl p-5 whitespace-pre-wrap font-sans leading-relaxed max-h-80 overflow-y-auto">
                  {lyrics.lyrics}
                </pre>
              </Card>

              {error && (
                <Card className="border-red-200 bg-red-50">
                  <p className="text-sm text-red-600">{error}</p>
                </Card>
              )}

              <Button
                variant="primary"
                size="lg"
                className="w-full"
                loading={genMusic}
                icon={<Music2 size={16} />}
                onClick={generateMusic}
              >
                Generate Full Track
              </Button>
            </motion.div>
          )}

          {/* Generating music — long loading state */}
          {step === "lyrics" && genMusic && (
            <motion.div
              key="generating"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
            >
              <Card className="text-center py-12">
                <motion.div
                  animate={{ rotate: 360 }}
                  transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                  className="w-14 h-14 rounded-full border-4 border-purple-200 border-t-purple-600 mx-auto mb-4"
                />
                <p className="font-bold text-gray-900">Generating your track...</p>
                <p className="text-sm text-gray-400 mt-1">This takes 30–60 seconds. Hang tight.</p>
              </Card>
            </motion.div>
          )}

          {/* STEP 3 — Music */}
          {step === "music" && music && (
            <motion.div
              key="music"
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -12 }}
              className="space-y-5"
            >
              <Card className="bg-gradient-to-br from-purple-50 to-white text-center py-8">
                <motion.div
                  animate={{ scale: [1, 1.08, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="w-16 h-16 rounded-2xl bg-gradient-to-br from-purple-700 to-purple-400 flex items-center justify-center mx-auto mb-4 shadow-purple-lg"
                >
                  <Music2 size={28} className="text-white" />
                </motion.div>
                <p className="font-bold text-gray-900 text-lg">Track Ready!</p>
                <p className="text-sm text-gray-500 mt-1">{music.message ?? "Your AI-generated track is live on Audiera."}</p>
                {music.song_id && (
                  <Badge variant="purple" className="mt-3">Song ID: {music.song_id}</Badge>
                )}
              </Card>

              <MusicPlayer
                title={music.title ?? theme}
                fileUrl={music.file_url}
                pageUrl={music.url}
                songId={music.song_id}
              />

              <div className="grid grid-cols-2 gap-3">
                <Button variant="secondary" size="md" onClick={reset} icon={<RotateCcw size={14} />}>
                  Create Another
                </Button>
                {music.url && (
                  <a href={music.url} target="_blank" rel="noopener noreferrer">
                    <Button variant="primary" size="md" className="w-full">
                      Open on Audiera
                    </Button>
                  </a>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </>
  );
}
