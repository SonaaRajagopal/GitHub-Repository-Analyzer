import { useState, useEffect, useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui";
import { H1 } from "../components/typography";
import ReactMarkdown from "react-markdown";
import type { ReactNode } from "react";

const ChatPage = () => {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const API_URL =
    (import.meta.env.VITE_API_URL as string) || "http://localhost:5000";
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState("");
  const [processing, setProcessing] = useState(true);
  const [repoUrl, setRepoUrl] = useState("");
  const [messages, setMessages] = useState<
    { role: "user" | "ai"; content: string }[]
  >([]);
  const [input, setInput] = useState("");
  const [sending, setSending] = useState(false);
  const chatEndRef = useRef<HTMLDivElement>(null);

  // Get repoUrl from query param
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setRepoUrl(params.get("repoUrl") || "");
  }, []);

  // Start processing on mount
  useEffect(() => {
    if (!sessionId || !repoUrl) return;
    const processRepo = async () => {
      try {
        await axios.post(
          `${API_URL}/api/v1/repositories/process`,
          { url: repoUrl, sessionId },
          { headers: { "Content-Type": "application/json" } }
        );
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to start processing");
        setProcessing(false);
      }
    };
    processRepo();
  }, [sessionId, repoUrl, API_URL]);

  // Poll status
  useEffect(() => {
    if (!sessionId) return;
    let interval: NodeJS.Timeout;
    const pollStatus = async () => {
      try {
        const res = await axios.get(
          `${API_URL}/api/v1/repositories/sessions/${sessionId}/status`
        );
        setStatus(res.data?.data?.status);
        if (res.data?.data?.status === "completed") {
          setProcessing(false);
          clearInterval(interval);
        } else if (res.data?.data?.status === "failed") {
          setError("Processing failed. Please try again.");
          setProcessing(false);
          clearInterval(interval);
        }
      } catch (err: any) {
        setError("Failed to get status");
        setProcessing(false);
        clearInterval(interval);
      }
    };
    interval = setInterval(pollStatus, 2000);
    pollStatus();
    return () => clearInterval(interval);
  }, [sessionId, API_URL]);

  // Scroll to bottom on new message
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !sessionId) return;
    const userMessage = { role: "user" as const, content: input };
    setMessages((msgs) => [...msgs, userMessage]);
    setInput("");
    setSending(true);
    try {
      const res = await axios.post(
        `${API_URL}/api/v1/query`,
        { sessionId, query: userMessage.content, k: 5 },
        { headers: { "Content-Type": "application/json" } }
      );
      const aiContent =
        res.data?.data?.answer || res.data?.message || "No response.";
      setMessages((msgs) => [...msgs, { role: "ai", content: aiContent }]);
    } catch (err: any) {
      setMessages((msgs) => [
        ...msgs,
        { role: "ai", content: "Error: Could not get a response." },
      ]);
    } finally {
      setSending(false);
    }
  };

  if (processing) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center bg-background">
        <H1>Processing Repository...</H1>
        <p className="text-muted-foreground mt-4">
          Please wait while we prepare your repository for chat.
        </p>
        {status && <p className="mt-2 text-blue-600">Status: {status}</p>}
        {error && <p className="mt-2 text-red-600">{error}</p>}
      </main>
    );
  }
  if (error) {
    return (
      <main className="min-h-screen flex flex-col items-center justify-center bg-background">
        <H1>Error</H1>
        <p className="text-red-600 mt-4">{error}</p>
        <Button className="mt-6" onClick={() => navigate("/")}>
          Go Home
        </Button>
      </main>
    );
  }
  return (
    <main className="min-h-screen flex flex-col items-center justify-center bg-background">
      <div className="w-full max-w-2xl flex flex-col h-[80vh] bg-card border rounded-2xl shadow-lg p-4">
        <div
          className="flex-1 overflow-y-auto mb-4 px-2"
          style={{ scrollbarWidth: "thin" }}
        >
          {messages.length === 0 && (
            <div className="text-center text-muted-foreground mt-8">
              Ask anything about your repository!
            </div>
          )}
          {messages.map((msg, idx) => (
            <div
              key={idx}
              className={`my-2 flex ${
                msg.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`rounded-xl px-4 py-2 max-w-[75%] whitespace-pre-line ${
                  msg.role === "user"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-foreground border"
                }`}
              >
                <ReactMarkdown
                  components={{
                    code({
                      inline,
                      className,
                      children,
                      ...props
                    }: {
                      inline?: boolean;
                      className?: string;
                      children?: ReactNode;
                      [key: string]: any;
                    }) {
                      return inline ? (
                        <code
                          className="bg-muted px-1 rounded text-sm"
                          {...props}
                        >
                          {children}
                        </code>
                      ) : (
                        <pre className="bg-black/80 text-white rounded p-3 overflow-x-auto my-2">
                          <code {...props}>{children}</code>
                        </pre>
                      );
                    },
                  }}
                >
                  {msg.content}
                </ReactMarkdown>
              </div>
            </div>
          ))}
          {sending && (
            <div className="my-2 flex justify-start">
              <div className="rounded-xl px-4 py-2 max-w-[75%] bg-muted text-foreground border animate-pulse">
                AI is typing...
              </div>
            </div>
          )}
          <div ref={chatEndRef} />
        </div>
        <form
          onSubmit={handleSend}
          className="flex gap-2 items-center border-t pt-2"
        >
          <input
            type="text"
            className="flex-1 px-4 py-2 rounded-lg border"
            placeholder="Type your question..."
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={sending}
            autoFocus
          />
          <Button type="submit" disabled={sending || !input.trim()}>
            {sending ? "Sending..." : "Send"}
          </Button>
        </form>
      </div>
    </main>
  );
};

export default ChatPage;
