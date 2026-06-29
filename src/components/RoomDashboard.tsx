import React, { useState } from "react";
import { Plus, Trash2, Calendar, ClipboardCheck, Layout, ChevronRight, CheckCircle2, AlertTriangle, Sparkles, BookOpen, Lightbulb, ShoppingBag, Eye, Heart, BarChart3, Star, ArrowLeft } from "lucide-react";
import { Room, ActionPlanStep, ChatMessage } from "../types";
import RoomChat from "./RoomChat";

interface RoomDashboardProps {
  rooms: Room[];
  selectedRoomId: string | null;
  onSelectRoom: (roomId: string | null) => void;
  onToggleStep: (roomId: string, stepId: number) => void;
  onUpdateChatHistory: (roomId: string, newHistory: ChatMessage[]) => void;
  onDeleteRoom: (roomId: string) => void;
  onTriggerNewScan: () => void;
}

export default function RoomDashboard({
  rooms,
  selectedRoomId,
  onSelectRoom,
  onToggleStep,
  onUpdateChatHistory,
  onDeleteRoom,
  onTriggerNewScan,
}: RoomDashboardProps) {
  
  const selectedRoom = rooms.find((r) => r.id === selectedRoomId);

  // --- DASHBOARD MATHS ---
  const totalRooms = rooms.length;
  
  const averageScore = totalRooms
    ? Math.round((rooms.reduce((acc, r) => acc + r.analysis.organizationScore, 0) / totalRooms) * 10) / 10
    : 0;

  // Calculate total steps and completed steps across all rooms
  let totalStepsCount = 0;
  let completedStepsCount = 0;
  rooms.forEach((r) => {
    r.analysis.actionPlan.forEach((step) => {
      totalStepsCount++;
      if (step.completed) completedStepsCount++;
    });
  });

  const overallProgressPercent = totalStepsCount
    ? Math.round((completedStepsCount / totalStepsCount) * 100)
    : 0;

  // Render main list / Grid of rooms
  if (!selectedRoom) {
    return (
      <div className="space-y-8" id="dashboard-grid-view">
        
        {/* Welcome & Global Statistics - Geometric Balance Style */}
        <div className="bg-white p-8 rounded-none border border-slate-200" id="global-stats-card">
          <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-8">
            <div className="space-y-1">
              <h2 className="text-2xl font-bold text-slate-900 uppercase tracking-tight flex items-center gap-2">
                Sanctuary Dashboard
              </h2>
              <p className="text-xs text-slate-500">Track, declutter, and elevate the organization level of your living areas with geometric symmetry.</p>
            </div>
            
            <button
              onClick={onTriggerNewScan}
              className="px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-none uppercase tracking-widest transition-colors inline-flex items-center gap-2"
            >
              <Plus className="w-4 h-4" /> Add Space to Organize
            </button>
          </div>

          {/* Quick Metrics Grid */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 border-t border-slate-200 pt-8">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-slate-50 text-slate-900 flex items-center justify-center border border-slate-200 rounded-none">
                <Layout className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Spaces Tracked</p>
                <h4 className="text-2xl font-black text-slate-900 tracking-tight">{totalRooms} Space{totalRooms !== 1 ? "s" : ""}</h4>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-slate-50 text-slate-900 flex items-center justify-center border border-slate-200 rounded-none">
                <Star className="w-5 h-5 fill-slate-950 text-slate-950" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Average Sanctuary Score</p>
                <h4 className="text-2xl font-black text-slate-900 tracking-tight">
                  {averageScore} <span className="text-xs text-slate-400 font-normal">/ 10</span>
                </h4>
              </div>
            </div>

            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-slate-50 text-slate-900 flex items-center justify-center border border-slate-200 rounded-none">
                <ClipboardCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Declutter Tasks Cleared</p>
                <div className="flex items-baseline gap-1.5">
                  <h4 className="text-2xl font-black text-slate-900 tracking-tight">
                    {completedStepsCount} <span className="text-sm text-slate-400 font-normal">/ {totalStepsCount}</span>
                  </h4>
                  <span className="text-xs font-bold text-slate-900">({overallProgressPercent}%)</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Dashboard Room Cards Grid */}
        {totalRooms === 0 ? (
          <div className="border border-dashed border-slate-300 rounded-none p-12 text-center text-slate-400 flex flex-col items-center justify-center min-h-[340px] bg-white">
            <div className="w-16 h-16 bg-slate-50 border border-slate-200 rounded-none flex items-center justify-center text-slate-400 shadow-xs mb-4">
              <Layout className="w-6 h-6" />
            </div>
            <h4 className="text-base font-bold text-slate-800 uppercase tracking-wider">No rooms uploaded yet</h4>
            <p className="text-xs text-slate-500 mt-1 max-w-sm">
              Upload a room photo to let our AI scan for clutters, build an interactive checklist, and begin organizing!
            </p>
            <button
              onClick={onTriggerNewScan}
              className="mt-6 px-6 py-3 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-none uppercase tracking-widest transition"
            >
              Analyze Your First Room
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6" id="dashboard-cards-grid">
            {rooms.map((room) => {
              const completedCount = room.analysis.actionPlan.filter((s) => s.completed).length;
              const totalCount = room.analysis.actionPlan.length;
              const roomProgress = totalCount ? Math.round((completedCount / totalCount) * 100) : 0;
              const score = room.analysis.organizationScore;

              // Color classification for organization score
              const scoreColorClass = 
                score >= 8 ? "bg-emerald-50 text-emerald-800 border border-emerald-200" :
                score >= 5 ? "bg-amber-50 text-amber-800 border border-amber-200" :
                "bg-rose-50 text-rose-800 border border-rose-200";

              return (
                <div
                  key={room.id}
                  onClick={() => onSelectRoom(room.id)}
                  className="bg-white rounded-none overflow-hidden border border-slate-200 cursor-pointer group transition-all duration-300 flex flex-col h-full hover:border-slate-900"
                >
                  {/* Card Banner Image */}
                  <div className="relative h-44 bg-slate-150 overflow-hidden border-b border-slate-200">
                    <img
                      src={room.imageUrl}
                      alt={room.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                    />
                    {/* Floating Room type badge */}
                    <span className="absolute bottom-3 left-3 px-2.5 py-1 bg-slate-900 text-white text-[9px] font-bold uppercase rounded-none tracking-widest">
                      {room.roomType}
                    </span>
                    {/* Floating Score Badge */}
                    <div className={`absolute top-3 right-3 px-3 py-1.5 font-black text-xs uppercase tracking-widest rounded-none border border-white flex flex-col items-center justify-center shadow-xs ${
                      score >= 8 ? "bg-emerald-600 text-white" :
                      score >= 5 ? "bg-amber-500 text-white" :
                      "bg-rose-600 text-white"
                    }`}>
                      SCORE {score}
                    </div>
                  </div>

                  {/* Card Info Body */}
                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider flex items-center gap-1">
                          <Calendar className="w-3 h-3" />
                          {room.createdAt}
                        </span>
                        <span className={`text-[9px] px-2 py-0.5 rounded-none font-bold uppercase ${scoreColorClass}`}>
                          {room.analysis.cleanlinessStatus}
                        </span>
                      </div>
                      <h4 className="font-bold text-base text-slate-900 truncate leading-tight group-hover:text-slate-900 group-hover:underline transition-all">
                        {room.name}
                      </h4>
                    </div>

                    {/* Progress slider bar */}
                    <div className="space-y-2 border-t border-slate-100 pt-4">
                      <div className="flex justify-between items-center text-[9px] font-bold uppercase tracking-wider text-slate-400">
                        <span>Organization Progress</span>
                        <span className="text-slate-700 font-extrabold">{roomProgress}%</span>
                      </div>
                      <div className="w-full h-1.5 bg-slate-100 border border-slate-200 rounded-none overflow-hidden">
                        <div
                          className="h-full bg-slate-900 rounded-none transition-all duration-500"
                          style={{ width: `${roomProgress}%` }}
                        />
                      </div>
                    </div>

                    {/* Card CTA Actions */}
                    <div className="flex items-center justify-between pt-2">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          if (confirm(`Are you sure you want to remove ${room.name}?`)) {
                            onDeleteRoom(room.id);
                          }
                        }}
                        className="p-2 text-slate-400 hover:text-rose-600 border border-transparent hover:border-rose-100 hover:bg-rose-50 transition rounded-none"
                        title="Delete space records"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>

                      <span className="inline-flex items-center gap-1 text-[10px] uppercase font-bold tracking-widest text-slate-950 group-hover:translate-x-1 transition-transform">
                        Explore Plan <ChevronRight className="w-4 h-4" />
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    );
  }

  // --- DETAILED ROOM ANALYSIS & CHAT VIEW ---
  const roomProgressPercent = selectedRoom.analysis.actionPlan.length
    ? Math.round(
        (selectedRoom.analysis.actionPlan.filter((s) => s.completed).length /
          selectedRoom.analysis.actionPlan.length) *
          100
      )
    : 0;

  const scoreVal = selectedRoom.analysis.organizationScore;

  return (
    <div className="space-y-8" id="room-detail-panel-view">
      
      {/* Detail Header Strip - Geometric Balance */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-slate-200 pb-6">
        <div className="space-y-1">
          <button
            onClick={() => onSelectRoom(null)}
            className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-500 hover:text-slate-900 transition"
          >
            <ArrowLeft className="w-4 h-4" /> Back to Dashboard
          </button>
          <h2 className="text-2xl font-bold uppercase tracking-tight text-slate-900 font-display">{selectedRoom.name}</h2>
          <p className="text-xs text-slate-500">{selectedRoom.roomType} • Analyzed on {selectedRoom.createdAt}</p>
        </div>

        <button
          onClick={() => {
            if (confirm("Delete this space record?")) {
              onDeleteRoom(selectedRoom.id);
              onSelectRoom(null);
            }
          }}
          className="px-4 py-2 border border-rose-300 hover:border-rose-400 text-rose-700 hover:bg-rose-50 text-xs font-bold uppercase tracking-widest rounded-none transition inline-flex items-center gap-2"
        >
          <Trash2 className="w-3.5 h-3.5" /> Delete Space
        </button>
      </div>

      {/* Main Two-Column workspace split */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Left Column: Visuals, Checklists & Containers */}
        <div className="lg:col-span-7 space-y-8">
          
          {/* Visual card of room with gauge - Geometric Style */}
          <div className="bg-white rounded-none border border-slate-200 grid grid-cols-1 md:grid-cols-12">
            
            {/* Left aspect: the photo */}
            <div className="md:col-span-5 h-56 md:h-full relative bg-slate-150 min-h-[220px]">
              <img
                src={selectedRoom.imageUrl}
                alt={selectedRoom.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover"
              />
            </div>

            {/* Right aspect: Score gauge & vibe progress */}
            <div className="md:col-span-7 p-6 flex flex-col justify-between space-y-6">
              <div className="space-y-4">
                <div className="flex justify-between items-start">
                  <div>
                    <span className="text-[10px] font-bold uppercase tracking-widest text-slate-400">Sanctuary Score</span>
                    <h4 className="text-4xl font-black text-slate-900 mt-1">
                      {scoreVal} <span className="text-sm font-bold text-slate-400">/ 10</span>
                    </h4>
                  </div>
                  <span className={`text-[10px] px-3 py-1 rounded-none border font-bold uppercase tracking-wider ${
                    scoreVal >= 8 ? "bg-emerald-50 text-emerald-800 border-emerald-200" :
                    scoreVal >= 5 ? "bg-amber-50 text-amber-800 border-amber-200" :
                    "bg-rose-50 text-rose-800 border-rose-200"
                  }`}>
                    {selectedRoom.analysis.cleanlinessStatus}
                  </span>
                </div>

                <div className="w-full h-2 bg-slate-100 border border-slate-200 rounded-none overflow-hidden">
                  <div
                    className={`h-full rounded-none transition-all duration-500 ${
                      scoreVal >= 8 ? "bg-emerald-600" :
                      scoreVal >= 5 ? "bg-amber-500" :
                      "bg-rose-600"
                    }`}
                    style={{ width: `${scoreVal * 10}%` }}
                  />
                </div>
              </div>

              {/* Checklist completion percent */}
              <div className="bg-slate-50 p-4 border border-slate-200 rounded-none flex items-center justify-between">
                <div className="space-y-0.5">
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Decluttering Progress</p>
                  <p className="text-xs text-slate-600">
                    {selectedRoom.analysis.actionPlan.filter((s) => s.completed).length} of {selectedRoom.analysis.actionPlan.length} completed
                  </p>
                </div>
                <div className="text-right">
                  <span className="text-2xl font-black text-slate-900">{roomProgressPercent}%</span>
                </div>
              </div>

              {/* Detected clutters list */}
              <div className="space-y-2">
                <span className="text-[10px] text-slate-400 font-bold uppercase tracking-widest block">Detected Objects</span>
                <div className="flex flex-wrap gap-1.5">
                  {selectedRoom.analysis.detectedItems.map((item, idx) => (
                    <span
                      key={idx}
                      className="text-[10px] font-bold uppercase tracking-wider bg-slate-100 text-slate-700 border border-slate-200 px-2.5 py-0.5 rounded-none"
                    >
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Action Checklist */}
          <div className="bg-white p-6 rounded-none border border-slate-200 space-y-6">
            <div className="flex items-center gap-3 border-b border-slate-150 pb-4">
              <div className="w-10 h-10 bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-900 rounded-none flex-shrink-0">
                <ClipboardCheck className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm uppercase tracking-wider">Actionable Decluttering Steps</h4>
                <p className="text-[10px] text-slate-400">Complete these customized tasks sequentially to reclaim your room.</p>
              </div>
            </div>

            <div className="space-y-3">
              {selectedRoom.analysis.actionPlan.map((step) => (
                <div
                  key={step.id}
                  onClick={() => onToggleStep(selectedRoom.id, step.id)}
                  className={`p-4 rounded-none border cursor-pointer transition flex items-start gap-4 select-none ${
                    step.completed
                      ? "bg-slate-50/50 border-slate-200 text-slate-400 line-through"
                      : "bg-white border-slate-200 hover:border-slate-900 text-slate-800"
                  }`}
                >
                  <button type="button" className="flex-shrink-0 mt-0.5">
                    {step.completed ? (
                      <div className="w-5 h-5 bg-slate-900 text-white border border-slate-900 flex items-center justify-center rounded-none">
                        <CheckCircle2 className="w-3.5 h-3.5" />
                      </div>
                    ) : (
                      <div className="w-5 h-5 border-2 border-slate-300 hover:border-slate-900 transition rounded-none bg-white"></div>
                    )}
                  </button>
                  
                  <div className="flex-1 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-2">
                    <p className="text-xs font-semibold leading-relaxed">{step.task}</p>
                    <div className="flex items-center gap-2 flex-shrink-0">
                      <span className="text-[9px] bg-slate-50 text-slate-600 border border-slate-200 px-2 py-0.5 rounded-none font-bold uppercase tracking-wider">
                        {step.duration}
                      </span>
                      <span className={`text-[9px] px-2 py-0.5 rounded-none font-bold uppercase tracking-wider border ${
                        step.priority === "High" ? "bg-rose-50 text-rose-800 border-rose-200" :
                        step.priority === "Medium" ? "bg-amber-50 text-amber-800 border-amber-200" :
                        "bg-slate-50 text-slate-600 border-slate-200"
                      }`}>
                        {step.priority}
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Bento Issues & Challenges */}
          <div className="bg-white p-6 rounded-none border border-slate-200 space-y-6">
            <div className="flex items-center gap-3 border-b border-slate-150 pb-4">
              <div className="w-10 h-10 bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-900 rounded-none flex-shrink-0">
                <AlertTriangle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm uppercase tracking-wider">Key Obstacles Identified</h4>
                <p className="text-[10px] text-slate-400">The core challenges making this space feel disorganized.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {selectedRoom.analysis.mainIssues.map((issue, idx) => (
                <div key={idx} className="p-5 bg-white border border-slate-200 rounded-none">
                  <h5 className="font-bold text-xs uppercase tracking-wider text-slate-900 flex items-center gap-2">
                    <span className="w-1.5 h-1.5 bg-slate-900 inline-block rotate-45"></span>
                    {issue.title}
                  </h5>
                  <p className="text-[11px] text-slate-500 mt-2.5 leading-relaxed">
                    {issue.description}
                  </p>
                </div>
              ))}
            </div>
          </div>

          {/* Storage Container Suggestions */}
          <div className="bg-white p-6 rounded-none border border-slate-200 space-y-6">
            <div className="flex items-center gap-3 border-b border-slate-150 pb-4">
              <div className="w-10 h-10 bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-900 rounded-none flex-shrink-0">
                <ShoppingBag className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-slate-900 text-sm uppercase tracking-wider">Recommended Storage Solutions</h4>
                <p className="text-[10px] text-slate-400">Smart physical containers recommended specifically to contain this clutter.</p>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {selectedRoom.analysis.storageSuggestions.map((s, idx) => (
                <div key={idx} className="p-5 bg-slate-50/50 border border-slate-200 rounded-none flex flex-col justify-between h-full space-y-3">
                  <div className="space-y-1">
                    <span className="text-[9px] font-bold text-slate-400 uppercase tracking-widest block">Recommended {idx + 1}</span>
                    <h5 className="font-bold text-xs text-slate-900 leading-snug">{s.item}</h5>
                  </div>
                  <div className="text-[10px] space-y-1.5 text-slate-600 border-t border-slate-200 pt-2.5">
                    <p><strong className="uppercase text-[9px] tracking-wider text-slate-400 block mb-0.5">Purpose</strong> {s.purpose}</p>
                    <p><strong className="uppercase text-[9px] tracking-wider text-slate-400 block mb-0.5">Placement</strong> {s.placement}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Zen Coach Motivation Quote - Geometric style with a solid left black line */}
          <div className="p-6 bg-slate-50 border-l-4 border-slate-900 rounded-none">
            <div className="space-y-2">
              <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest block">Zen Coach Vibe Check</span>
              <p className="text-sm text-slate-800 font-medium italic leading-relaxed">
                "{selectedRoom.analysis.zenVibe}"
              </p>
            </div>
          </div>

        </div>

        {/* Right Column: AI Chat companion (stuck alongside workspace) */}
        <div className="lg:col-span-5 lg:sticky lg:top-24">
          <RoomChat
            room={selectedRoom}
            onUpdateChatHistory={onUpdateChatHistory}
          />
        </div>

      </div>
    </div>
  );
}
