import React, { useState, useEffect } from "react";
import { Layout, Trophy, Sparkles, FolderOpen, Flame, HelpCircle } from "lucide-react";
import { Room, ChatMessage } from "./types";
import { SAMPLE_ROOMS } from "./data/sampleRooms";
import RoomDashboard from "./components/RoomDashboard";
import RoomAnalyzer from "./components/RoomAnalyzer";
import TipsChallenge from "./components/TipsChallenge";

export default function App() {
  // Navigation states
  const [activeTab, setActiveTab] = useState<"spaces" | "challenges">("spaces");
  const [isCreating, setIsCreating] = useState(false);
  const [selectedRoomId, setSelectedRoomId] = useState<string | null>(null);

  // Load persisted rooms from local storage, fallback to mock room samples
  const [rooms, setRooms] = useState<Room[]>(() => {
    const saved = localStorage.getItem("sanctuary_rooms");
    if (saved) {
      try {
        return JSON.parse(saved);
      } catch (e) {
        console.error("Failed to parse saved sanctuary rooms:", e);
      }
    }
    return SAMPLE_ROOMS;
  });

  // Save rooms to local storage whenever state changes
  useEffect(() => {
    localStorage.setItem("sanctuary_rooms", JSON.stringify(rooms));
  }, [rooms]);

  // --- ACTIONS & HANDLERS ---

  // Handle addition of a newly AI-analyzed space
  const handleAddRoom = (newRoom: Room) => {
    setRooms((prev) => [newRoom, ...prev]);
    setSelectedRoomId(newRoom.id);
    setIsCreating(false);
    setActiveTab("spaces");
  };

  // Toggle checklist item progress inside a room's plan
  const handleToggleStep = (roomId: string, stepId: number) => {
    setRooms((prev) =>
      prev.map((room) => {
        if (room.id !== roomId) return room;
        return {
          ...room,
          analysis: {
            ...room.analysis,
            actionPlan: room.analysis.actionPlan.map((step) =>
              step.id === stepId ? { ...step, completed: !step.completed } : step
            ),
          },
        };
      })
    );
  };

  // Update multi-turn chat history for a room
  const handleUpdateChatHistory = (roomId: string, newHistory: ChatMessage[]) => {
    setRooms((prev) =>
      prev.map((room) => (room.id === roomId ? { ...room, chatHistory: newHistory } : room))
    );
  };

  // Remove a room record
  const handleDeleteRoom = (roomId: string) => {
    setRooms((prev) => prev.filter((r) => r.id !== roomId));
    if (selectedRoomId === roomId) {
      setSelectedRoomId(null);
    }
  };

  return (
    <div className="min-h-screen bg-linen text-slate-800 font-sans antialiased flex flex-col">
      
      {/* Visual Header - Geometric Balance Style */}
      <header className="bg-white border-b border-slate-200 sticky top-0 z-40 h-20 flex items-center">
        <div className="max-w-7xl w-full mx-auto px-4 md:px-10 flex flex-col sm:flex-row justify-between items-center gap-4">
          
          {/* Brand Logo Title */}
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-slate-900 flex items-center justify-center rounded-none flex-shrink-0">
              <div className="w-5 h-5 border-2 border-white rotate-45"></div>
            </div>
            <div>
              <h1 className="text-xl font-black tracking-tight text-slate-900 uppercase font-display">
                ZenSpace<span className="text-slate-500 font-light font-sans text-xs lowercase ml-1 tracking-normal">.ai</span>
              </h1>
              <p className="text-[9px] text-slate-400 font-bold uppercase tracking-widest -mt-0.5">Sanctuary Organizer</p>
            </div>
          </div>

          {/* Navigation Controls - Geometric & Sharp */}
          <div className="flex items-center gap-2">
            <button
              onClick={() => {
                setActiveTab("spaces");
                setIsCreating(false);
              }}
              className={`px-4 py-2 rounded-none text-xs font-bold uppercase tracking-widest border transition-all flex items-center gap-1.5 ${
                activeTab === "spaces" && !isCreating
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white text-slate-500 border-slate-200 hover:text-slate-900 hover:border-slate-300"
              }`}
            >
              <FolderOpen className="w-3.5 h-3.5" />
              My Spaces
            </button>
            
            <button
              onClick={() => {
                setActiveTab("challenges");
                setIsCreating(false);
                setSelectedRoomId(null);
              }}
              className={`px-4 py-2 rounded-none text-xs font-bold uppercase tracking-widest border transition-all flex items-center gap-1.5 ${
                activeTab === "challenges"
                  ? "bg-slate-900 text-white border-slate-900"
                  : "bg-white text-slate-500 border-slate-200 hover:text-slate-900 hover:border-slate-300"
              }`}
            >
              <Trophy className="w-3.5 h-3.5" />
              Challenges & Wisdom
            </button>
          </div>

        </div>
      </header>

      {/* Primary Workspace Stage */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 md:px-10 py-8">
        
        {isCreating ? (
          <RoomAnalyzer
            onAddRoom={handleAddRoom}
            onBackToDashboard={() => setIsCreating(false)}
          />
        ) : activeTab === "spaces" ? (
          <RoomDashboard
            rooms={rooms}
            selectedRoomId={selectedRoomId}
            onSelectRoom={setSelectedRoomId}
            onToggleStep={handleToggleStep}
            onUpdateChatHistory={handleUpdateChatHistory}
            onDeleteRoom={handleDeleteRoom}
            onTriggerNewScan={() => setIsCreating(true)}
          />
        ) : (
          <TipsChallenge />
        )}

      </main>

      {/* Simple Footer */}
      <footer className="bg-white border-t border-slate-200 py-6 text-slate-400 text-[10px] font-bold uppercase tracking-wider mt-12">
        <div className="max-w-7xl w-full mx-auto px-4 md:px-10 flex flex-col sm:flex-row justify-between items-center gap-4">
          <div>
            <p className="text-slate-900">ZenSpace AI Organizer • Powered by Gemini 3.1 Pro</p>
            <p className="text-slate-400 font-normal normal-case mt-0.5">Mindful physical layout optimization for home tranquility</p>
          </div>
          <div className="flex gap-4 items-center">
            <span className="hover:text-slate-900 transition cursor-pointer flex items-center gap-1">
              <HelpCircle className="w-3.5 h-3.5" /> Guide.pdf
            </span>
            <span className="text-slate-300">|</span>
            <span>v1.0.4</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
