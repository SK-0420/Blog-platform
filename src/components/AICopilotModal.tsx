import { useState } from "react";
import { Sparkles, X, Copy, Check, Lightbulb, ListCollapse, FileEdit, MessageSquareText, RefreshCw } from "lucide-react";
import api from "../lib/api";

interface AICopilotWidgetProps {
  onClose: () => void;
  onApplyGeneratedText: (text: string) => void;
  currentTitle?: string;
  currentContent?: string;
  currentCategory?: string;
}

export default function AICopilotModal({ 
  onClose, 
  onApplyGeneratedText, 
  currentTitle = "", 
  currentContent = "",
  currentCategory = "Tech"
}: AICopilotWidgetProps) {
  const [activeTab, setActiveTab] = useState<"ideas" | "outline" | "improve" | "summarize">("ideas");
  const [loading, setLoading] = useState(false);
  const [promptInput, setPromptInput] = useState("");
  const [resultText, setResultText] = useState("");
  const [copySuccess, setCopySuccess] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const handleGenerate = async () => {
    setLoading(true);
    setErrorMessage("");
    setResultText("");

    try {
      const response = await api.post("/api/ai/generate", {
        promptType: activeTab,
        title: activeTab === "ideas" ? promptInput : currentTitle,
        category: currentCategory,
        content: activeTab === "improve" || activeTab === "summarize" ? currentContent : ""
      });

      setResultText(response.data.text);
    } catch (err: any) {
      console.error(err);
      setErrorMessage(
        err.response?.data?.message || 
        "Something went wrong while connecting to the AI helper. Please verify your GEMINI_API_KEY environment variable."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleCopyToClipboard = () => {
    if (!resultText) return;
    navigator.clipboard.writeText(resultText);
    setCopySuccess(true);
    setTimeout(() => setCopySuccess(false), 2000);
  };

  const handleInsert = () => {
    if (!resultText) return;
    onApplyGeneratedText(resultText);
  };

  return (
    <div className="fixed inset-y-0 right-0 w-full sm:w-[480px] z-55 bg-white dark:bg-gray-900 border-l border-gray-250 dark:border-gray-800 shadow-2xl flex flex-col transition-all duration-300 transform translate-x-0">
      
      {/* Header */}
      <div className="p-6 border-b border-gray-150 dark:border-gray-800 flex items-center justify-between bg-gradient-to-r from-violet-50/50 to-indigo-50/50 dark:from-violet-950/20 dark:to-indigo-950/20">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-violet-600 to-indigo-600 flex items-center justify-center text-white shadow-sm shadow-violet-500/20 animate-pulse">
            <Sparkles className="w-4.5 h-4.5" />
          </div>
          <div>
            <h3 className="text-base font-bold text-gray-900 dark:text-gray-100">
              BlogSphere Copilot
            </h3>
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Powered by Google Gemini 3.5 Flash
            </p>
          </div>
        </div>
        <button 
          onClick={onClose}
          className="p-1.5 rounded-lg text-gray-400 hover:text-gray-600 dark:hover:text-gray-200 hover:bg-gray-100 dark:hover:bg-gray-800 transition"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* Main Tabs Selection */}
      <div className="p-4 bg-gray-50 dark:bg-gray-950 border-b border-gray-150 dark:border-gray-800 grid grid-cols-4 gap-1.5">
        
        <button
          onClick={() => { setActiveTab("ideas"); setResultText(""); setErrorMessage(""); }}
          className={`px-2 py-2.5 rounded-xl text-xs font-semibold flex flex-col items-center gap-1 transition ${
            activeTab === "ideas"
              ? "bg-violet-600 text-white shadow-md shadow-violet-500/10"
              : "text-gray-500 hover:bg-gray-150 dark:hover:bg-gray-850 dark:text-gray-400"
          }`}
        >
          <Lightbulb className="w-4 h-4" />
          Get Ideas
        </button>

        <button
          onClick={() => { setActiveTab("outline"); setResultText(""); setErrorMessage(""); }}
          className={`px-2 py-2.5 rounded-xl text-xs font-semibold flex flex-col items-center gap-1 transition ${
            activeTab === "outline"
              ? "bg-violet-600 text-white shadow-md shadow-violet-500/10"
              : "text-gray-500 hover:bg-gray-150 dark:hover:bg-gray-850 dark:text-gray-400"
          }`}
        >
          <ListCollapse className="w-4 h-4" />
          Outliner
        </button>

        <button
          onClick={() => { setActiveTab("improve"); setResultText(""); setErrorMessage(""); }}
          className={`px-2 py-2.5 rounded-xl text-xs font-semibold flex flex-col items-center gap-1 transition ${
            activeTab === "improve"
              ? "bg-violet-600 text-white shadow-md shadow-violet-500/10"
              : "text-gray-500 hover:bg-gray-150 dark:hover:bg-gray-850 dark:text-gray-400"
          }`}
        >
          <FileEdit className="w-4 h-4" />
          Polish draft
        </button>

        <button
          onClick={() => { setActiveTab("summarize"); setResultText(""); setErrorMessage(""); }}
          className={`px-2 py-2.5 rounded-xl text-xs font-semibold flex flex-col items-center gap-1 transition ${
            activeTab === "summarize"
              ? "bg-violet-600 text-white shadow-md shadow-violet-500/10"
              : "text-gray-500 hover:bg-gray-150 dark:hover:bg-gray-850 dark:text-gray-400"
          }`}
        >
          <MessageSquareText className="w-4 h-4" />
          Summarize
        </button>

      </div>

      {/* Tab Context panel */}
      <div className="flex-grow overflow-y-auto p-6 space-y-5">
        
        {activeTab === "ideas" && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl relative bg-blue-50/50 dark:bg-blue-950/10 border border-blue-105 dark:border-blue-900/20 text-xs text-blue-700 dark:text-blue-300">
              ⚡ Provide a simple concept or topic keywords. BlogSphere Copilot will automatically churn out 5 engaging title opportunities!
            </div>
            
            <div className="space-y-2">
              <label className="text-xs font-bold text-gray-700 dark:text-gray-300 uppercase tracking-widest">Topic Keywords</label>
              <input
                type="text"
                placeholder="e.g. Serverless SaaS, design rules, productivity habits"
                value={promptInput}
                onChange={(e) => setPromptInput(e.target.value)}
                className="w-full px-4 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-900 placeholder-gray-400 text-sm focus:outline-none focus:ring-2 focus:ring-violet-500 text-gray-900 dark:text-gray-100"
              />
            </div>
          </div>
        )}

        {activeTab === "outline" && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/10 border border-indigo-105 dark:border-indigo-900/20 text-xs text-indigo-700 dark:text-indigo-400">
              📊 Outliner reads your current **Title** and crafts a highly structured table of contents outline complete with helpful writing advice templates.
            </div>
            
            <div className="p-4 rounded-xl border border-gray-150 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-xs">
              <span className="font-bold uppercase tracking-wider block text-gray-400 mb-1">Target Title</span>
              <span className="font-semibold text-gray-800 dark:text-gray-200">{currentTitle || "Please enter a blog title to utilize this tool!"}</span>
            </div>
          </div>
        )}

        {activeTab === "improve" && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-violet-50/50 dark:bg-violet-950/10 border border-violet-105 dark:border-violet-900/20 text-xs text-violet-700 dark:text-violet-400">
              ✍️ Polish reads your current **Content Draft** container below, proofreading for syntax, correcting styling gaps, and proposing beautiful paragraphs!
            </div>
            
            <div className="p-4 rounded-xl border border-gray-150 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-xs">
              <span className="font-bold uppercase tracking-wider block text-gray-400 mb-1">Draft Size</span>
              <span className="font-semibold text-gray-800 dark:text-gray-200">
                {currentContent ? `${currentContent.split(/\s+/).length} Words detected` : "Please type some content first!"}
              </span>
            </div>
          </div>
        )}

        {activeTab === "summarize" && (
          <div className="space-y-4">
            <div className="p-4 rounded-xl bg-emerald-50/50 dark:bg-emerald-950/10 border border-emerald-105 dark:border-emerald-900/20 text-xs text-emerald-700 dark:text-emerald-400">
              📖 Summarize reviews your current **Content** draft and produces a short, persuasive, 2-sentence SEO description perfect for sharing.
            </div>
            
            <div className="p-4 rounded-xl border border-gray-150 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-xs">
              <span className="font-bold uppercase tracking-wider block text-gray-400 mb-1">Source Size</span>
              <span className="font-semibold text-gray-800 dark:text-gray-200">
                {currentContent ? `${currentContent.length} characters in draft` : "Please write some text first!"}
              </span>
            </div>
          </div>
        )}

        {/* Call CTA button */}
        <button
          onClick={handleGenerate}
          disabled={loading || (activeTab === "ideas" && !promptInput) || (activeTab !== "ideas" && !currentTitle && !currentContent)}
          className="w-full py-3 rounded-full relative bg-gradient-to-r from-violet-600 to-indigo-600 hover:opacity-90 disabled:opacity-55 text-white text-sm font-semibold shadow-lg shadow-violet-500/10 flex items-center justify-center gap-2 cursor-pointer transition-opacity"
        >
          {loading ? (
            <>
              <RefreshCw className="w-4 h-4 animate-spin" />
              Writing magic content...
            </>
          ) : (
            <>
              <Sparkles className="w-4 h-4" />
              Generate with Gemini AI
            </>
          )}
        </button>

        {/* Error panel */}
        {errorMessage && (
          <div className="p-4 rounded-xl bg-red-50 dark:bg-red-950/20 border border-red-150 dark:border-red-900/30 text-xs text-red-600 dark:text-red-400">
            {errorMessage}
          </div>
        )}

        {/* Output result content */}
        {resultText && (
          <div className="mt-6 space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-gray-500 uppercase tracking-widest">Generated Result</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={handleCopyToClipboard}
                  className="px-2.5 py-1 rounded-md text-xs border border-gray-200 dark:border-gray-700 hover:bg-gray-100 dark:hover:bg-gray-800 flex items-center gap-1.5 transition text-gray-600 dark:text-gray-300"
                >
                  {copySuccess ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
                  {copySuccess ? "Copied" : "Copy"}
                </button>
                {activeTab !== "ideas" && (
                  <button
                    onClick={handleInsert}
                    className="px-2.5 py-1 rounded-md text-xs text-white bg-violet-600 hover:bg-violet-750 flex items-center gap-1 transition"
                  >
                    Insert as content
                  </button>
                )}
              </div>
            </div>
            
            <div className="p-5 rounded-2xl bg-gray-50 dark:bg-gray-950 text-gray-800 dark:text-gray-200 text-sm whitespace-pre-wrap leading-relaxed max-h-96 overflow-y-auto border border-gray-150 dark:border-gray-800 font-sans">
              {resultText}
            </div>
          </div>
        )}

      </div>

      {/* Bottom Footer instructions */}
      <div className="p-4 border-t border-gray-150 dark:border-gray-800 bg-gray-50 dark:bg-gray-950 text-[10px] text-gray-400 text-center">
        BlogSphere Copilot is an independent writing aid. Always feel free to verify and edit all generated articles before publishing.
      </div>

    </div>
  );
}
