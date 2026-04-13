"use client";
import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Play, Pause, Music2, ExternalLink } from "lucide-react";

interface MusicPlayerProps {
  title?: string;
  fileUrl?: string;  // Direct MP3 for playback
  pageUrl?: string;  // Audiera song page link
  songId?: number;
}

export default function MusicPlayer({ title, fileUrl, pageUrl, songId }: MusicPlayerProps) {
  const [playing, setPlaying] = useState(false);
  const audioRef = useRef<HTMLAudioElement | null>(null);

  const toggle = () => {
    if (!audioRef.current) return;
    if (playing) {
      audioRef.current.pause();
    } else {
      audioRef.current.play();
    }
    setPlaying(!playing);
  };

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      className="bg-gradient-to-br from-purple-700 to-purple-500 rounded-2xl p-6 text-white shadow-purple-lg"
    >
      <div className="flex items-center gap-4">
        {/* Album art placeholder */}
        <div className="relative w-16 h-16 rounded-xl bg-white/20 flex items-center justify-center shrink-0 overflow-hidden">
          <Music2 size={24} className="text-white/70" />
          {playing && (
            <motion.div
              animate={{ scale: [1, 1.3, 1] }}
              transition={{ duration: 1.2, repeat: Infinity }}
              className="absolute inset-0 bg-white/10 rounded-xl"
            />
          )}
        </div>

        <div className="flex-1 min-w-0">
          <p className="font-bold text-sm truncate">{title ?? "Generated Track"}</p>
          {songId && <p className="text-purple-200 text-xs mt-0.5 font-mono">ID: {songId}</p>}

          {/* Fake waveform */}
          <div className="flex items-end gap-0.5 h-6 mt-2">
            {Array.from({ length: 24 }).map((_, i) => (
              <motion.div
                key={i}
                animate={playing ? {
                  height: [`${Math.random() * 60 + 20}%`, `${Math.random() * 60 + 20}%`],
                } : { height: "30%" }}
                transition={{ duration: 0.4, repeat: Infinity, delay: i * 0.04 }}
                className="w-1 bg-white/50 rounded-full"
                style={{ height: "30%" }}
              />
            ))}
          </div>
        </div>

        {/* Controls */}
        <div className="flex items-center gap-2 shrink-0">
          {fileUrl && (
            <button
              onClick={toggle}
              className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
            >
              {playing ? <Pause size={16} /> : <Play size={16} className="ml-0.5" />}
            </button>
          )}

          {pageUrl && (
            <a
              href={pageUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 flex items-center justify-center transition-colors"
            >
              <ExternalLink size={15} />
            </a>
          )}
        </div>
      </div>

      {fileUrl && (
        <audio
          ref={audioRef}
          src={fileUrl}
          onEnded={() => setPlaying(false)}
          className="hidden"
        />
      )}
    </motion.div>
  );
}
