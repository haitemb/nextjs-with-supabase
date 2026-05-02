"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { TheatreViewer } from "./theatre/TheatreViewer";

export function DashboardClient() {
  const [text, setText] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<any>(null); // To store Gemini output separately
  const [showJson, setShowJson] = useState(false);

  const handleGenerate = async () => {
    setError(null);
    setResult(null);
    
    if (text && file) {
      setError("Please provide either text or a file, not both.");
      return;
    }

    if (!text.trim() && !file) {
      setError("Please provide text or upload a file.");
      return;
    }

    setLoading(true);

    try {
      const formData = new FormData();
      if (file) {
        formData.append("file", file);
      } else if (text) {
        formData.append("text", text);
      }

      const res = await fetch("/api/process-play", {
        method: "POST",
        body: formData,
      });
      
      const contentType = res.headers.get("content-type");
      let data: any = null;
      
      if (contentType && contentType.includes("application/json")) {
        data = await res.json();
      } else {
        const textRes = await res.text();
        throw new Error(`Server returned a non-JSON error: ${textRes.substring(0, 100)}...`);
      }

      if (!res.ok) {
        throw new Error(data?.error || "Failed to process.");
      }

      console.log("Processed Extracted Result:", data.data);
      setResult(data.data);
      
    } catch (err: any) {
      console.error("Generate error:", err);
      setError(err.message || "An unexpected error occurred.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`flex flex-col gap-6 w-full mx-auto mt-8 ${result ? 'max-w-5xl' : 'max-w-2xl'}`}>
      {!result ? (
        <div className="flex flex-col gap-4">
          {error && <div className="text-red-500 text-sm p-3 bg-red-50 dark:bg-red-950/20 rounded-md">{error}</div>}
          
          <div className="flex flex-col gap-2">
            <label className="text-sm font-medium">Upload File (.txt, .docx, .pdf)</label>
            <input 
              type="file" 
              accept=".txt,.pdf,.docx" 
              onChange={(e) => setFile(e.target.files?.[0] || null)}
              className="text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-semibold file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
            />
          </div>

          <div className="flex items-center gap-4">
            <div className="flex-1 h-px bg-border"></div>
            <span className="text-xs text-muted-foreground uppercase">OR</span>
            <div className="flex-1 h-px bg-border"></div>
          </div>

          <div className="flex flex-col gap-2">
            <Textarea
              placeholder="Paste your play text here..."
              className="min-h-[250px] text-base resize-y"
              value={text}
              onChange={(e) => setText(e.target.value)}
            />
            <p className="text-sm text-foreground/60">
              Enter the text you want to process.
            </p>
          </div>
          
          <div className="flex justify-end mt-4">
            <Button
              onClick={handleGenerate}
              disabled={loading || (!text.trim() && !file)}
              className="w-full sm:w-auto"
            >
              {loading ? "Processing..." : "Generate"}
            </Button>
          </div>
        </div>
      ) : (
        <div className="flex flex-col gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold">{result.title || "Untitled Play"}</h2>
            <div className="flex gap-2">
              <Button variant="outline" onClick={() => setShowJson(!showJson)}>
                {showJson ? "Hide JSON" : "Show JSON"}
              </Button>
              <Button variant="secondary" onClick={() => setResult(null)}>
                Start Over
              </Button>
            </div>
          </div>

          {showJson ? (
            <div className="p-4 bg-muted rounded-md flex flex-col gap-2">
              <h3 className="font-semibold text-lg">Extraction Result:</h3>
              <pre className="text-xs overflow-auto max-h-[400px] whitespace-pre-wrap" dir="ltr">
                {JSON.stringify(result, null, 2)}
              </pre>
            </div>
          ) : (
            <TheatreViewer playData={result} />
          )}
        </div>
      )}
    </div>
  );
}

