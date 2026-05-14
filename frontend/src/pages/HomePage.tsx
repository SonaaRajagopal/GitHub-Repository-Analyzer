import { useState } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Button } from "@/components/ui";
import { ModeToggle } from "../components/theme";
import { H1 } from "../components/typography";

const HomePage = () => {
  const [repoUrl, setRepoUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const API_URL =
    (import.meta.env.VITE_API_URL as string) || "http://localhost:5000";
  const navigate = useNavigate();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    try {
      // Create session
      const res = await axios.post(
        `${API_URL}/api/v1/repositories/sessions`,
        { repositoryUrl: repoUrl },
        { headers: { "Content-Type": "application/json" } }
      );
      const data = res.data;
      if (res.status === 201 && data.data?.sessionId) {
        navigate(
          `/chat/${data.data.sessionId}?repoUrl=${encodeURIComponent(repoUrl)}`
        );
      } else {
        setError(data.message || "Failed to create session");
      }
    } catch (err: any) {
      setError(err.response?.data?.message || "Network error");
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="min-h-screen bg-background">
      <nav className="sticky flex justify-between top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 p-4">
        <H1>RepoQuery</H1>
        <ModeToggle />
      </nav>
      <div className="flex justify-center mt-8 mb-8">
        <div className="bg-card border rounded-2xl shadow-lg p-8 w-full max-w-xl">
          <h2 className="text-2xl font-bold mb-4 text-left">
            Start a New Repo Session
          </h2>
          <form
            onSubmit={handleSubmit}
            className="flex flex-col sm:flex-row items-center gap-4"
          >
            <input
              type="url"
              required
              placeholder="Enter GitHub repo URL (e.g. https://github.com/user/repo)"
              value={repoUrl}
              onChange={(e) => setRepoUrl(e.target.value)}
              className="px-4 py-2 border rounded-lg w-full flex-1"
              disabled={loading}
            />
            <Button
              type="submit"
              disabled={loading || !repoUrl}
              className="w-full sm:w-auto"
            >
              {loading ? "Creating Session..." : "Start"}
            </Button>
          </form>
          {error && (
            <div className="text-red-600 font-semibold mt-4 text-left">
              {error}
            </div>
          )}
        </div>
      </div>
    </main>
  );
};

export default HomePage;
