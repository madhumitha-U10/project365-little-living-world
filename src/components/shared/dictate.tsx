import { Mic, Square } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";

type Result = { isFinal: boolean; 0: { transcript: string } };
type Recognition = {
  lang: string; continuous: boolean; interimResults: boolean;
  onresult: ((event: { resultIndex: number; results: ArrayLike<Result> }) => void) | null;
  onend: (() => void) | null;
  onerror: ((event: { error: string }) => void) | null;
  start: () => void; stop: () => void;
};

/** Voice typing through the browser. Renders nothing where the browser cannot do it. */
export function Dictate({ onText }: { onText: (text: string) => void }) {
  const [Engine, setEngine] = useState<(new () => Recognition) | null>(null);
  const [listening, setListening] = useState(false);
  const [problem, setProblem] = useState("");
  const active = useRef<Recognition | null>(null);
  const deliver = useRef(onText);
  deliver.current = onText;

  useEffect(() => {
    const scope = window as unknown as Record<string, (new () => Recognition) | undefined>;
    const found = scope["SpeechRecognition"] ?? scope["webkitSpeechRecognition"];
    if (found) setEngine(() => found);
    return () => active.current?.stop();
  }, []);

  if (!Engine) return null;

  function toggle() {
    if (listening) return active.current?.stop();
    const recognition = new Engine!();
    recognition.lang = "en-IN";
    recognition.continuous = true;
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      for (let i = event.resultIndex; i < event.results.length; i += 1) {
        const result = event.results[i];
        if (result?.isFinal) deliver.current(result[0].transcript.trim());
      }
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = (event) => setProblem(event.error === "not-allowed" ? "Allow the microphone to speak your words." : "Voice typing stopped. Please try again.");
    active.current = recognition;
    setProblem("");
    recognition.start();
    setListening(true);
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <Button type="button" size="sm" variant={listening ? "default" : "outline"} aria-pressed={listening} onClick={toggle}>
        {listening ? <Square /> : <Mic />}{listening ? "Stop listening" : "Speak instead"}
      </Button>
      {problem && <p role="alert" className="text-sm text-destructive">{problem}</p>}
    </div>
  );
}
export const addSpoken = (current: string, spoken: string) => (current.trim() ? `${current.trimEnd()} ${spoken}` : spoken);
