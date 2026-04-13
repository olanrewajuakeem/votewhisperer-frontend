"use client";
import { motion } from "framer-motion";
import { TrendingUp, Crown, Heart, Play } from "lucide-react";
import Badge from "@/components/ui/Badge";
import { formatNumber } from "@/lib/utils";
import type { LeaderboardSong, TopPick } from "@/lib/api";

interface SongCardProps {
  song: LeaderboardSong;
  rank: number;
  totalPlays: number;
  pick?: TopPick;
  index: number;
}

export default function SongCard({ song, rank, totalPlays, pick, index }: SongCardProps) {
  const pct = totalPlays > 0 ? (song.plays / totalPlays) * 100 : 0;
  const rankColors = ["from-yellow-400 to-amber-500", "from-gray-300 to-gray-400", "from-amber-600 to-amber-700"];
  const rankColor  = rank <= 3 ? rankColors[rank - 1] : "from-purple-200 to-purple-300";

  const cardClass = `block bg-white rounded-2xl border p-5 flex flex-col gap-3 transition-all duration-200 hover:border-purple-300 ${
    pick ? "border-purple-300 shadow-purple-sm" : "border-purple-100 shadow-sm"
  }`;

  const inner = (
    <>
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className={`w-8 h-8 rounded-xl bg-gradient-to-br ${rankColor} flex items-center justify-center shadow-sm shrink-0`}>
            {rank === 1 ? <Crown size={14} className="text-white" /> : (
              <span className="text-white text-xs font-bold">{rank}</span>
            )}
          </div>
          <div>
            <p className="font-bold text-gray-900 text-sm leading-tight">{song.title}</p>
            <div className="flex items-center gap-3 mt-0.5">
              <span className="text-xs text-gray-400 flex items-center gap-1">
                <Play size={10} className="text-gray-400" />{formatNumber(song.plays)}
              </span>
              <span className="text-xs text-gray-400 flex items-center gap-1">
                <Heart size={10} className="text-gray-400" />{formatNumber(song.likes)}
              </span>
            </div>
          </div>
        </div>

        <div className="flex flex-col items-end gap-1 shrink-0">
          <div className="flex items-center gap-1 text-purple-700 font-bold text-sm">
            <TrendingUp size={13} />
            {formatNumber(song.plays)}
          </div>
          {pick && (
            <Badge variant="purple" size="sm">
              Score {(pick.score * 100).toFixed(0)}%
            </Badge>
          )}
        </div>
      </div>

      <div>
        <div className="flex items-center justify-between mb-1.5">
          <span className="text-xs text-gray-400">Play share</span>
          <span className="text-xs font-semibold text-gray-600">{pct.toFixed(1)}%</span>
        </div>
        <div className="h-2 bg-purple-50 rounded-full overflow-hidden">
          <motion.div
            initial={{ width: 0 }}
            animate={{ width: `${pct}%` }}
            transition={{ delay: index * 0.07 + 0.3, duration: 0.7, ease: "easeOut" }}
            className={`h-full rounded-full ${
              pick ? "bg-gradient-to-r from-purple-700 to-purple-400" : "bg-gradient-to-r from-purple-300 to-purple-200"
            }`}
          />
        </div>
      </div>

      {pick?.signal_summary && (
        <p className="text-xs text-gray-500 bg-purple-50 rounded-lg px-3 py-2">
          {pick.signal_summary}
        </p>
      )}
    </>
  );

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: index * 0.07, duration: 0.35 }}
      whileHover={{ x: 4 }}
    >
      <a href={song.url} target="_blank" rel="noopener noreferrer" className={cardClass}>
        {inner}
      </a>
    </motion.div>
  );
}
