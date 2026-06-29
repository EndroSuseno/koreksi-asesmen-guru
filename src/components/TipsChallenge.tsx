import React, { useState, useEffect } from "react";
import { Play, Square, Trophy, CheckCircle, Flame, Sparkles, BookOpen, Clock, AlertCircle } from "lucide-react";
import { DailyChallenge } from "../types";

const CHALLENGES: DailyChallenge[] = [
  {
    id: "challenge-1",
    title: "The 5-Minute Flat Surface Sweep",
    description: "Pick exactly one flat surface (a desk, kitchen counter, coffee table) and clear absolutely everything off of it. Wipe it clean and only return the absolute essentials.",
    durationMinutes: 5,
    iconName: "Sparkles",
    difficulty: "Easy",
  },
  {
    id: "challenge-2",
    title: "The 10-Item Donate Dash",
    description: "Grab a donation bag, set a timer, and walk around your room to find 10 items you no longer use, need, or love, and place them in the bag to give away.",
    durationMinutes: 10,
    iconName: "Trophy",
    difficulty: "Medium",
  },
  {
    id: "challenge-3",
    title: "Drawer Devotion Sprint",
    description: "Empty exactly one messy drawer (like a junk drawer or socks drawer). Group everything into categories, throw away actual trash, and organize the survivors neatly.",
    durationMinutes: 15,
    iconName: "Flame",
    difficulty: "Medium",
  },
  {
    id: "challenge-4",
    title: "Tangled Cables Rescue",
    description: "Identify a nest of tangled cables behind a TV, desk, or bedside. Untangle, wipe the dust, label the cords, and bundle them using ties or clips.",
    durationMinutes: 12,
    iconName: "Clock",
    difficulty: "Hard",
  }
];

export default function TipsChallenge() {
  const [activeChallengeIdx, setActiveChallengeIdx] = useState(0);
  const [timeLeft, setTimeLeft] = useState<number | null>(null);
  const [isTimerRunning, setIsTimerRunning] = useState(false);
  const [completedChallenges, setCompletedChallenges] = useState<string[]>([]);
  const [streakCount, setStreakCount] = useState(3); // Start with a small motivating streak!

  const activeChallenge = CHALLENGES[activeChallengeIdx];

  // Timer tick
  useEffect(() => {
    let timer: any;
    if (isTimerRunning && timeLeft !== null && timeLeft > 0) {
      timer = setInterval(() => {
        setTimeLeft((prev) => (prev !== null ? prev - 1 : null));
      }, 1000);
    } else if (timeLeft === 0) {
      setIsTimerRunning(false);
      // Play a audio signal if supported, or alert
      try {
        const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
        const oscillator = audioCtx.createOscillator();
        const gainNode = audioCtx.createGain();
        oscillator.connect(gainNode);
        gainNode.connect(audioCtx.destination);
        oscillator.type = "sine";
        oscillator.frequency.setValueAtTime(440, audioCtx.currentTime); // A4
        gainNode.gain.setValueAtTime(0.5, audioCtx.currentTime);
        oscillator.start();
        oscillator.stop(audioCtx.currentTime + 1.2);
      } catch (e) {
        console.log("Audio feedback not supported in this frame environment");
      }
      
      // Auto complete
      handleCompleteChallenge(activeChallenge.id);
    }
    return () => clearInterval(timer);
  }, [isTimerRunning, timeLeft]);

  const handleStartTimer = (mins: number) => {
    setTimeLeft(mins * 60);
    setIsTimerRunning(true);
  };

  const handleStopTimer = () => {
    setIsTimerRunning(false);
    setTimeLeft(null);
  };

  const handleCompleteChallenge = (id: string) => {
    if (!completedChallenges.includes(id)) {
      setCompletedChallenges((prev) => [...prev, id]);
      setStreakCount((prev) => prev + 1);
    }
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs < 10 ? "0" : ""}${secs}`;
  };

  return (
    <div className="space-y-8" id="tips-challenges-container">
      {/* Daily Challenge & Focus Timer Card - Geometric Slate Style */}
      <div className="bg-slate-900 text-white p-8 rounded-none border border-slate-800 relative overflow-hidden animate-fade-in" id="challenge-active-card">
        
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-8 relative z-10">
          <div className="space-y-4 max-w-xl">
            <div className="flex items-center gap-2">
              <span className="bg-slate-800 text-slate-300 text-[9px] px-2.5 py-1 rounded-none font-bold border border-slate-700 tracking-widest uppercase flex items-center gap-1.5">
                <Flame className="w-3.5 h-3.5 fill-orange-400 text-orange-400" />
                Daily Challenge
              </span>
              <span className={`text-[9px] px-2.5 py-1 rounded-none border font-bold uppercase tracking-widest ${
                activeChallenge.difficulty === "Easy" ? "bg-emerald-950 text-emerald-300 border-emerald-800" :
                activeChallenge.difficulty === "Medium" ? "bg-amber-950 text-amber-300 border-amber-800" :
                "bg-rose-950 text-rose-300 border-rose-800"
              }`}>
                {activeChallenge.difficulty}
              </span>
            </div>
            <h3 className="text-2xl font-bold tracking-tight text-white font-display uppercase">{activeChallenge.title}</h3>
            <p className="text-sm text-slate-300 leading-relaxed font-sans">{activeChallenge.description}</p>
            
            {/* Carousel navigation dots - Square geometric indicators */}
            <div className="flex items-center gap-2 pt-2">
              {CHALLENGES.map((ch, idx) => (
                <button
                  key={ch.id}
                  onClick={() => {
                    setActiveChallengeIdx(idx);
                    handleStopTimer();
                  }}
                  className={`w-3 h-3 rounded-none transition-all ${
                    activeChallengeIdx === idx ? "bg-white w-6" : "bg-slate-700 hover:bg-slate-600"
                  }`}
                  aria-label={`Go to challenge ${idx + 1}`}
                />
              ))}
            </div>
          </div>

          {/* Action timer block - Sharp Slate container */}
          <div className="bg-slate-950 p-6 rounded-none border border-slate-800 flex flex-col items-center justify-center text-center min-w-[240px]">
            {timeLeft !== null ? (
              <div className="space-y-4">
                <p className="text-[10px] text-slate-400 uppercase tracking-widest font-bold">FOCUS TIMER</p>
                <div className="text-4xl font-mono font-black tracking-widest text-white">
                  {formatTime(timeLeft)}
                </div>
                <button
                  onClick={handleStopTimer}
                  className="px-5 py-2.5 bg-rose-700 hover:bg-rose-800 text-white font-bold text-xs uppercase tracking-widest rounded-none transition flex items-center gap-1.5 mx-auto"
                >
                  <Square className="w-3.5 h-3.5 fill-current" />
                  Cancel Timer
                </button>
              </div>
            ) : (
              <div className="space-y-4 w-full">
                <div className="flex items-center gap-2 justify-center text-slate-300">
                  <Clock className="w-4 h-4 text-slate-400" />
                  <span className="text-[10px] font-bold uppercase tracking-wider">{activeChallenge.durationMinutes} Minute Challenge</span>
                </div>
                
                {completedChallenges.includes(activeChallenge.id) ? (
                  <div className="space-y-2">
                    <span className="inline-flex items-center gap-1.5 px-3 py-1 bg-emerald-950 text-emerald-300 text-xs rounded-none border border-emerald-800 font-bold uppercase tracking-wider">
                      <CheckCircle className="w-4 h-4 text-emerald-400" /> Completed Today
                    </span>
                    <p className="text-[10px] text-slate-400 uppercase tracking-wider">Excellent organization effort</p>
                  </div>
                ) : (
                  <div className="space-y-2 w-full">
                    <button
                      onClick={() => handleStartTimer(activeChallenge.durationMinutes)}
                      className="w-full py-3 bg-white hover:bg-slate-150 text-slate-900 font-bold text-xs uppercase tracking-widest rounded-none transition flex items-center justify-center gap-1.5"
                    >
                      <Play className="w-3.5 h-3.5 fill-current" /> Start {activeChallenge.durationMinutes}m Timer
                    </button>
                    <button
                      onClick={() => handleCompleteChallenge(activeChallenge.id)}
                      className="w-full py-2 bg-slate-800 hover:bg-slate-750 text-slate-300 text-[10px] font-bold uppercase tracking-widest rounded-none transition"
                    >
                      Mark Complete
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Motivational Stats strip */}
        <div className="border-t border-slate-800 mt-6 pt-5 flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-400">
          <div className="flex items-center gap-2">
            <span className="w-6 h-6 bg-slate-800 border border-slate-700 text-white flex items-center justify-center rounded-none">
              <Trophy className="w-3.5 h-3.5 text-amber-400" />
            </span>
            <span>Completed Today: <strong className="text-slate-200">{completedChallenges.length}</strong></span>
          </div>
          <div className="flex items-center gap-2">
            <Flame className="w-4 h-4 text-orange-400 fill-orange-400 animate-pulse" />
            <span>Streak: <strong className="text-slate-200">{streakCount} Days</strong></span>
          </div>
        </div>
      </div>

      {/* Organizer wisdom rules */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8" id="zen-wisdom-grid">
        <div className="bg-white p-6 md:p-8 rounded-none border border-slate-200 space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-150 pb-4">
            <div className="w-10 h-10 bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-900 rounded-none">
              <BookOpen className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-slate-900 text-sm uppercase tracking-wider">Golden Decluttering Rules</h4>
          </div>
          
          <div className="space-y-5">
            <div className="flex gap-4 items-start">
              <span className="w-6 h-6 bg-slate-100 text-slate-900 font-bold text-xs border border-slate-200 flex items-center justify-center flex-shrink-0 mt-0.5 rounded-none">01</span>
              <div>
                <h5 className="font-bold text-xs uppercase tracking-wider text-slate-900">The 20 / 20 Rule</h5>
                <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                  If you are keeping an item "just in case", ask: Can you replace it for under $20 in under 20 minutes? If yes, discard or donate it.
                </p>
              </div>
            </div>

            <div className="flex gap-4 items-start">
              <span className="w-6 h-6 bg-slate-100 text-slate-900 font-bold text-xs border border-slate-200 flex items-center justify-center flex-shrink-0 mt-0.5 rounded-none">02</span>
              <div>
                <h5 className="font-bold text-xs uppercase tracking-wider text-slate-900">The Container Rule</h5>
                <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                  A shelf, drawer, or bin is not just storage—it is a physical limit. If your books spill over the bookshelf, don't buy more shelves; reduce your book count to fit the container.
                </p>
              </div>
            </div>

            <div className="flex gap-4 items-start">
              <span className="w-6 h-6 bg-slate-100 text-slate-900 font-bold text-xs border border-slate-200 flex items-center justify-center flex-shrink-0 mt-0.5 rounded-none">03</span>
              <div>
                <h5 className="font-bold text-xs uppercase tracking-wider text-slate-900">Spark Joy (KonMari Method)</h5>
                <p className="text-[11px] text-slate-500 mt-1 leading-relaxed">
                  Hold the object physically. Does it inspire delight, comfort, or a spark of joy? If it only inspires guilt, memory clutter, or obligation, thank it and let it go.
                </p>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white p-6 md:p-8 rounded-none border border-slate-200 space-y-6">
          <div className="flex items-center gap-3 border-b border-slate-150 pb-4">
            <div className="w-10 h-10 bg-slate-50 border border-slate-200 flex items-center justify-center text-slate-900 rounded-none">
              <Sparkles className="w-5 h-5" />
            </div>
            <h4 className="font-bold text-slate-900 text-sm uppercase tracking-wider">Aesthetic Organization Advice</h4>
          </div>

          <div className="space-y-6">
            <div className="p-5 bg-slate-50 border-l-4 border-slate-900 rounded-none flex gap-3 text-xs text-slate-800 leading-relaxed">
              <AlertCircle className="w-4 h-4 text-slate-900 flex-shrink-0 mt-0.5" />
              <div>
                <strong className="font-bold uppercase tracking-wider text-slate-900 block mb-1">Clear Surfaces First</strong>
                Visual clutter on high-touch surfaces (kitchen counters, desk surfaces) sends immediate signals of stress to your brain. Clean these first to gain instant momentum.
              </div>
            </div>

            <div className="space-y-3.5 text-xs text-slate-600">
              <div className="flex items-start gap-3">
                <span className="w-1.5 h-1.5 bg-slate-900 inline-block rotate-45 flex-shrink-0 mt-1.5"></span>
                <span><strong>Group by category:</strong> Never tidy by room; tidy by item category (e.g. all clothes, then all papers).</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-1.5 h-1.5 bg-slate-900 inline-block rotate-45 flex-shrink-0 mt-1.5"></span>
                <span><strong>One In, One Out:</strong> For every new item of clothing or book you buy, donate one existing item.</span>
              </div>
              <div className="flex items-start gap-3">
                <span className="w-1.5 h-1.5 bg-slate-900 inline-block rotate-45 flex-shrink-0 mt-1.5"></span>
                <span><strong>Invisible storage:</strong> Keep frequently-used items out in plain sight, but keep seasonal or rare items hidden in labelled storage.</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
