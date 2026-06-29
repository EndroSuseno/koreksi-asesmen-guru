import React, { useState, useRef, useEffect } from "react";
import { Send, Sparkles, MessageSquare, AlertCircle, HelpCircle, User } from "lucide-react";
import { Room, ChatMessage } from "../types";

interface RoomChatProps {
  room: Room;
  onUpdateChatHistory: (roomId: string, newHistory: ChatMessage[]) => void;
}

const QUICK_PROMPTS = [
  "How should I start decluttering this room?",
  "Where can I find the recommended storage bins?",
  "Give me a quick pep talk to get started!",
  "How can I keep this space neat in the long-term?"
];

export default function RoomChat({ room, onUpdateChatHistory }: RoomChatProps) {
  const [userInput, setUserInput] = useState("");
  const [isSending, setIsSending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const messagesEndRef = useRef<HTMLDivElement | null>(null);

  // Auto scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [room.chatHistory]);

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isSending) return;

    setError(null);
    setIsSending(true);

    const userMessage: ChatMessage = {
      id: "msg-" + Date.now(),
      role: "user",
      text: text.trim(),
      createdAt: new Date().toISOString()
    };

    const updatedHistory = [...room.chatHistory, userMessage];
    // Optimistic state update
    onUpdateChatHistory(room.id, updatedHistory);
    setUserInput("");

    try {
      const response = await fetch("/api/chat-message", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          history: room.chatHistory.map(msg => ({ role: msg.role, text: msg.text })),
          message: text.trim(),
          roomContext: {
            id: room.id,
            name: room.name,
            roomType: room.roomType,
            analysis: room.analysis
          },
          // Send image base64 if it's the first actual user chat message, to save bandwidth thereafter
          imageBase64: room.chatHistory.length <= 1 ? room.imageUrl : undefined
        }),
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || "Failed to get AI reply.");
      }

      const data = await response.json();

      const coachMessage: ChatMessage = {
        id: "msg-" + (Date.now() + 1),
        role: "model",
        text: data.reply || "I am reflecting on your space. Let me know what specific items you want to focus on!",
        createdAt: new Date().toISOString()
      };

      onUpdateChatHistory(room.id, [...updatedHistory, coachMessage]);
    } catch (err: any) {
      console.error(err);
      setError(err.message || "Something went wrong. Make sure your API key is configured.");
    } finally {
      setIsSending(false);
    }
  };

  return (
    <div className="bg-white rounded-none border border-slate-200 flex flex-col h-[580px]" id="room-chat-panel">
      {/* Panel Header */}
      <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between rounded-none">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-none bg-slate-900 flex items-center justify-center text-white shadow-sm flex-shrink-0">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h4 className="font-bold text-xs text-slate-900 flex items-center gap-1.5 uppercase tracking-wide">
              Zen Space Coach
              <span className="w-1.5 h-1.5 rounded-none bg-emerald-500 inline-block animate-pulse" title="Online"></span>
            </h4>
            <p className="text-[10px] text-slate-500 uppercase tracking-wider font-semibold">Expert Organizing Companion</p>
          </div>
        </div>
        <div className="text-[9px] px-2.5 py-1 bg-slate-100 border border-slate-250 text-slate-800 font-bold rounded-none uppercase tracking-widest">
          {room.roomType}
        </div>
      </div>

      {/* Messages Feed */}
      <div className="flex-1 p-4 overflow-y-auto space-y-4 bg-slate-50/50" id="chat-messages-container">
        {room.chatHistory.map((msg) => {
          const isUser = msg.role === "user";
          return (
            <div
              key={msg.id}
              className={`flex gap-2.5 max-w-[85%] ${isUser ? "ml-auto flex-row-reverse" : "mr-auto"}`}
            >
              <div className={`w-7 h-7 rounded-none flex items-center justify-center text-[9px] font-bold uppercase tracking-wider flex-shrink-0 border border-slate-200 shadow-sm ${
                isUser ? "bg-slate-900 text-white border-slate-900" : "bg-slate-200 text-slate-800"
              }`}>
                {isUser ? <User className="w-3.5 h-3.5" /> : "ZC"}
              </div>
              <div className={`p-3 rounded-none text-xs leading-relaxed ${
                isUser 
                  ? "bg-slate-900 text-white font-medium" 
                  : "bg-white text-slate-800 border border-slate-200"
              }`}>
                {/* Simple Markdown Formatting Parser for bold and bullet points */}
                <div className="space-y-1.5 whitespace-pre-line">
                  {msg.text.split("\n").map((line, lIdx) => {
                    let formattedLine: React.ReactNode = line;
                    
                    // Bullet lists - Geometric markers
                    if (line.trim().startsWith("- ") || line.trim().startsWith("* ")) {
                      formattedLine = (
                        <span className="flex gap-1.5 items-start">
                          <span className="text-slate-500 mt-1.5 text-[8px]">▪</span>
                          <span>{line.trim().substring(2)}</span>
                        </span>
                      );
                    }
                    
                    return <div key={lIdx}>{formattedLine}</div>;
                  })}
                </div>
              </div>
            </div>
          );
        })}

        {/* AI Typing Loader */}
        {isSending && (
          <div className="flex gap-2.5 max-w-[80%] mr-auto">
            <div className="w-7 h-7 rounded-none bg-slate-200 text-slate-800 border border-slate-300 flex items-center justify-center text-[9px] font-bold flex-shrink-0">
              ZC
            </div>
            <div className="p-3 bg-white border border-slate-200 rounded-none shadow-xs flex items-center gap-1.5">
              <span className="w-1.5 h-1.5 bg-slate-600 rounded-none animate-bounce" style={{ animationDelay: "0ms" }}></span>
              <span className="w-1.5 h-1.5 bg-slate-600 rounded-none animate-bounce" style={{ animationDelay: "150ms" }}></span>
              <span className="w-1.5 h-1.5 bg-slate-600 rounded-none animate-bounce" style={{ animationDelay: "300ms" }}></span>
            </div>
          </div>
        )}

        {error && (
          <div className="p-3 bg-rose-50 border border-rose-200 rounded-none text-rose-800 text-[11px] flex gap-2 items-center">
            <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <div ref={messagesEndRef} />
      </div>

      {/* Suggested Quick Replies */}
      {room.chatHistory.length < 3 && !isSending && (
        <div className="px-4 py-3 bg-slate-50 border-t border-slate-200 flex flex-wrap gap-1.5">
          {QUICK_PROMPTS.map((prompt) => (
            <button
              key={prompt}
              onClick={() => handleSendMessage(prompt)}
              className="text-[9px] bg-white hover:bg-slate-900 text-slate-700 hover:text-white border border-slate-200 px-3 py-1.5 rounded-none font-bold uppercase tracking-wider transition-all"
            >
              {prompt}
            </button>
          ))}
        </div>
      )}

      {/* Message Input Box */}
      <div className="p-4 border-t border-slate-200 bg-white rounded-none">
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage(userInput);
          }}
          className="flex gap-2 items-center"
        >
          <input
            type="text"
            value={userInput}
            onChange={(e) => setUserInput(e.target.value)}
            placeholder={`Ask Zen Coach about organizing your ${room.roomType}...`}
            disabled={isSending}
            className="flex-1 bg-slate-50 border border-slate-200 focus:border-slate-900 rounded-none px-4 py-3 text-xs text-slate-800 placeholder-slate-400 outline-none transition disabled:bg-slate-100 disabled:cursor-not-allowed font-medium"
          />
          <button
            type="submit"
            disabled={!userInput.trim() || isSending}
            className={`p-3 rounded-none text-white flex items-center justify-center transition-all ${
              !userInput.trim() || isSending 
                ? "bg-slate-200 text-slate-400 cursor-not-allowed" 
                : "bg-slate-900 hover:bg-slate-800"
            }`}
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
}
