import React, { useState, useEffect } from "react";
import { Upload, Camera, FileImage, Sparkles, CheckSquare, Square, Trash2, ArrowLeft, Lightbulb, ClipboardList, ShieldAlert, ShoppingBag, Eye, Star } from "lucide-react";
import { Room, ActionPlanStep } from "../types";

interface RoomAnalyzerProps {
  onAddRoom: (newRoom: Room) => void;
  onBackToDashboard: () => void;
}

const ROOM_TYPES = [
  "Living Room",
  "Bedroom",
  "Home Office",
  "Kitchen",
  "Bathroom",
  "Closet / Wardrobe",
  "Playroom",
  "Garage / Storage",
  "Other Space"
];

const SCANNING_PHASES = [
  "Parsing image pixels and metadata...",
  "Isolating open horizontal surfaces (desks, counters)...",
  "Detecting category items (clothing, papers, cups, cables)...",
  "Measuring clutter volume and floor density...",
  "Running organizational psychologist model...",
  "Structuring budget-friendly storage options...",
  "Synthesizing customized step-by-step action plan...",
  "Formulating Zen Space Coach review..."
];

export default function RoomAnalyzer({ onAddRoom, onBackToDashboard }: RoomAnalyzerProps) {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [roomType, setRoomType] = useState("Home Office");
  const [customName, setCustomName] = useState("");
  
  const [isScanning, setIsScanning] = useState(false);
  const [scanProgressIndex, setScanProgressIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);

  // Rotate loading texts
  useEffect(() => {
    let interval: any;
    if (isScanning) {
      interval = setInterval(() => {
        setScanProgressIndex((prev) => (prev < SCANNING_PHASES.length - 1 ? prev + 1 : 0));
      }, 1100);
    } else {
      setScanProgressIndex(0);
    }
    return () => clearInterval(interval);
  }, [isScanning]);

  const handleFile = (file: File) => {
    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image file.");
      return;
    }
    
    // File size limit 10MB
    if (file.size > 10 * 1024 * 1024) {
      setError("File is too large. Please select an image smaller than 10MB.");
      return;
    }

    setSelectedFile(file);
    setError(null);

    const reader = new FileReader();
    reader.onloadend = () => {
      setImagePreview(reader.result as string);
    };
    reader.readAsDataURL(file);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = () => {
    setDragOver(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const handleStartAnalysis = async () => {
    if (!imagePreview) {
      setError("Please upload a photo of your room first.");
      return;
    }

    setIsScanning(true);
    setError(null);

    try {
      const response = await fetch("/api/analyze-room", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          imageBase64: imagePreview,
          roomType,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Analysis failed.");
      }

      const data = await response.json();

      // Structure our new room object
      const nameOfRoom = customName.trim() || `My ${roomType}`;
      
      const newRoom: Room = {
        id: "room-" + Date.now(),
        name: nameOfRoom,
        roomType,
        imageUrl: imagePreview,
        createdAt: new Date().toLocaleDateString("en-US", {
          month: "short",
          day: "numeric",
          year: "numeric",
        }),
        analysis: {
          organizationScore: data.organizationScore,
          cleanlinessStatus: data.cleanlinessStatus,
          detectedItems: data.detectedItems || [],
          mainIssues: data.mainIssues || [],
          // Map to include a completed: false property for the checklist
          actionPlan: (data.actionPlan || []).map((step: any) => ({
            ...step,
            completed: false
          })),
          storageSuggestions: data.storageSuggestions || [],
          zenVibe: data.zenVibe || "Your room looks full of potential. Let's clear the clutter together!"
        },
        chatHistory: [
          {
            id: "chat-welcome",
            role: "model",
            text: `Welcome to your newly analyzed ${roomType}! I've completed a full check of your photo and rated it a **${data.organizationScore}/10** on organization. Let's tackle this step-by-step! Ask me any specific questions, like "Where should I start?" or "How can I sort this pile?"`,
            createdAt: new Date().toISOString()
          }
        ]
      };

      onAddRoom(newRoom);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "An error occurred while analyzing the room. Please check your API configuration.");
    } finally {
      setIsScanning(false);
    }
  };

  return (
    <div className="space-y-8" id="room-analyzer-container">
      {/* Back Header */}
      <div className="flex items-center justify-between">
        <button
          onClick={onBackToDashboard}
          className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-slate-500 hover:text-slate-900 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to Spaces
        </button>
        <span className="text-[9px] bg-slate-900 text-white px-3 py-1 rounded-none font-bold uppercase tracking-widest">
          AI Analysis Core
        </span>
      </div>

      {/* Analyzer Config Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        
        {/* Upload Column */}
        <div className="lg:col-span-7 space-y-6 bg-white p-6 md:p-8 rounded-none border border-slate-200 flex flex-col justify-between">
          
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-bold uppercase tracking-tight text-slate-900 font-display">Upload Room Photo</h3>
              <p className="text-xs text-slate-500 mt-1">Capture or drag a photo of the cluttered area you wish to organize.</p>
            </div>

            {/* Drag & Drop Area */}
            <div
              onDragOver={handleDragOver}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`border-2 border-dashed rounded-none p-8 flex flex-col items-center justify-center text-center cursor-pointer transition-all relative min-h-[300px] ${
                dragOver 
                  ? "border-slate-900 bg-slate-50/50 scale-[1.01]" 
                  : imagePreview 
                  ? "border-slate-300 bg-white" 
                  : "border-slate-300 hover:border-slate-900 bg-slate-50/20"
              }`}
            >
              <input
                type="file"
                accept="image/*"
                onChange={handleFileChange}
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
              />

              {imagePreview ? (
                <div className="space-y-4 relative z-20 w-full">
                  <img
                    src={imagePreview}
                    alt="Uploaded Room"
                    className="max-h-[240px] object-contain rounded-none mx-auto border border-slate-200"
                  />
                  <div>
                    <p className="text-xs text-slate-900 font-bold uppercase tracking-wider truncate max-w-[280px] mx-auto">
                      {selectedFile ? selectedFile.name : "Captured Photo"}
                    </p>
                    <p className="text-[10px] text-slate-400 uppercase font-semibold tracking-wider mt-1">Click or drag a new image to replace</p>
                  </div>
                </div>
              ) : (
                <div className="space-y-4 text-slate-400 max-w-sm mx-auto">
                  <div className="w-12 h-12 bg-slate-50 border border-slate-200 rounded-none flex items-center justify-center text-slate-500 mx-auto">
                    <Upload className="w-5 h-5" />
                  </div>
                  <div>
                    <p className="text-xs uppercase font-bold tracking-widest text-slate-800 leading-relaxed">Drag & drop your photo, or click to browse</p>
                    <p className="text-[11px] text-slate-400 mt-1">Supports standard photos, PNG, JPG (Max 10MB)</p>
                  </div>
                  
                  {/* Small Camera capture note */}
                  <div className="pt-2 flex justify-center gap-2 text-[10px] font-bold uppercase tracking-widest text-slate-400">
                    <Camera className="w-4 h-4 text-slate-800" />
                    <span>Works on phone cameras</span>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Quick Clear option */}
          {imagePreview && (
            <div className="flex justify-end mt-4">
              <button
                onClick={() => {
                  setImagePreview(null);
                  setSelectedFile(null);
                }}
                className="text-xs text-slate-400 hover:text-rose-600 uppercase font-bold tracking-widest flex items-center gap-1 transition"
              >
                <Trash2 className="w-3.5 h-3.5" /> Clear Photo
              </button>
            </div>
          )}
        </div>

        {/* Configuration Column */}
        <div className="lg:col-span-5 bg-white p-6 md:p-8 rounded-none border border-slate-200 flex flex-col justify-between gap-8">
          <div className="space-y-6">
            <div>
              <h3 className="text-xl font-bold uppercase tracking-tight text-slate-900 font-display">Customize Details</h3>
              <p className="text-xs text-slate-500 mt-1">Define room characteristics to improve organization precision.</p>
            </div>

            {/* Room Name Input */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-slate-500 block">Space Name (Optional)</label>
              <input
                type="text"
                value={customName}
                onChange={(e) => setCustomName(e.target.value)}
                placeholder="e.g., My Chaotic Home Office, Messy Closet"
                className="w-full px-3 py-3 bg-slate-50 border border-slate-200 rounded-none text-xs outline-none focus:border-slate-900 focus:bg-white transition-all font-semibold"
              />
            </div>

            {/* Room Type Selector */}
            <div className="space-y-2">
              <label className="text-xs font-bold uppercase tracking-widest text-slate-500 block">Space Category</label>
              <div className="grid grid-cols-2 gap-2 max-h-[220px] overflow-y-auto pr-1">
                {ROOM_TYPES.map((type) => {
                  const isSelected = roomType === type;
                  return (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setRoomType(type)}
                      className={`px-3 py-3 rounded-none text-[10px] font-bold uppercase tracking-wider border text-left transition-all ${
                        isSelected 
                          ? "bg-slate-900 border-slate-900 text-white" 
                          : "bg-slate-50 border-slate-200 text-slate-600 hover:bg-slate-100 hover:border-slate-350"
                      }`}
                    >
                      {type}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Action Trigger */}
          <div className="space-y-4">
            {error && (
              <div className="p-4 bg-rose-50 border border-rose-200 text-rose-800 text-xs rounded-none flex gap-2 items-center font-medium">
                <ShieldAlert className="w-4 h-4 text-rose-600 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}

            <button
              onClick={handleStartAnalysis}
              disabled={isScanning || !imagePreview}
              className={`w-full py-4 rounded-none font-bold uppercase tracking-widest text-xs text-white flex items-center justify-center gap-2 transition ${
                isScanning || !imagePreview
                  ? "bg-slate-200 text-slate-400 cursor-not-allowed"
                  : "bg-slate-900 hover:bg-slate-850"
              }`}
            >
              {isScanning ? (
                <>
                  <svg className="animate-spin h-4 w-4 text-white" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Scanning Space...
                </>
              ) : (
                <>
                  <Sparkles className="w-4 h-4" />
                  Analyze Space with AI
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Full-screen scanning modal overlay */}
      {isScanning && (
        <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-md flex flex-col items-center justify-center p-6 text-center text-white select-none">
          <div className="max-w-md space-y-6">
            
            {/* Animated scanning box */}
            <div className="relative w-72 h-52 bg-slate-950 border-2 border-slate-700 rounded-none shadow-2xl overflow-hidden mx-auto">
              {/* Fake grid lines */}
              <div className="absolute inset-0 bg-[linear-gradient(to_right,#1e293b_1px,transparent_1px),linear-gradient(to_bottom,#1e293b_1px,transparent_1px)] bg-[size:24px_24px] opacity-40"></div>
              
              {/* Captured preview if available */}
              {imagePreview && (
                <img
                  src={imagePreview}
                  alt="Scanning Mock"
                  className="w-full h-full object-cover opacity-30 select-none"
                />
              )}

              {/* Animated glowing lasers */}
              <div className="absolute top-0 inset-x-0 h-0.5 bg-white shadow-[0_0_15px_#ffffff] animate-bounce duration-1000 ease-in-out"></div>
            </div>

            <div className="space-y-3">
              <h4 className="text-lg font-bold uppercase tracking-widest flex items-center justify-center gap-2 font-display">
                <Sparkles className="w-5 h-5" />
                AI Room Audit In Progress...
              </h4>
              <p className="text-[10px] text-slate-300 font-mono uppercase tracking-widest h-8 flex items-center justify-center max-w-sm mx-auto">
                {SCANNING_PHASES[scanProgressIndex]}
              </p>
            </div>

            <p className="text-[9px] text-slate-500 uppercase tracking-widest leading-relaxed">
              This process takes about 5 to 15 seconds. Our professional Zen algorithms are analyzing object relations and building custom blueprints.
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
