import { useState, useEffect } from "react";
import "./App.css";

const API_URL = import.meta.env.DEV
  ? "http://localhost:4000"
  : import.meta.env.VITE_BACKEND_URL;

function App() {
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("Idle...");
  const [downloadLink, setDownloadLink] = useState(null);
  const [isRunning, setIsRunning] = useState(false);
  const [controller, setController] = useState(null);

  const startScraping = async () => {
    if (!query.trim()) return alert("Enter a query or URL!");

    const abortController = new AbortController();
    setController(abortController);

    setIsRunning(true);
    setStatus("Scraping in progress...");
    setDownloadLink(null);

    try {
      const res = await fetch(`${API_URL}/scrape`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query }),
        signal: abortController.signal,
      });

      const data = await res.json();
      if (data.success) {
        setStatus("Scraping completed successfully!");
        setDownloadLink(`${API_URL}${data.downloadUrl}`);
      } else {
        setStatus("Scraping failed. Check console for details.");
        console.error("Scraping failed:", data.error);
      }
    } catch (err) {
      if (err.name === "AbortError") {
        setStatus("Scraping cancelled by user.");
      } else {
        console.error("Request failed:", err);
        setStatus("Network or server error. See console.");
      }
    } finally {
      setIsRunning(false);
      setController(null);
    }
  };

  // Auto-download CSV
  useEffect(() => {
    if (!downloadLink) return;
    const link = document.createElement("a");
    link.href = downloadLink;
    link.download = "";
    document.body.appendChild(link);
    link.click();
    link.remove();
    setDownloadLink(null);
  }, [downloadLink]);

  return (
    <div className="container">
      <header>
        <h1>Google Maps Scraper</h1>
        <p>Enter a search term or Google Maps URL:</p>
      </header>

      <div className="card">
        <input
          type="text"
          placeholder="e.g. travel agencies in Bangalore"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          disabled={isRunning}
        />

        <div className="row">
          <button
            className="primary"
            onClick={startScraping}
            disabled={isRunning}
          >
            {isRunning ? "Scraping..." : "Start Scraping"}
          </button>

          {isRunning && (
            <button
              className="secondary"
              onClick={() => controller?.abort()}
            >
              Cancel
            </button>
          )}
        </div>

        <div
          className={`status ${
            status.includes("success")
              ? "success"
              : status.includes("failed") || status.includes("error")
              ? "error"
              : "info"
          }`}
        >
          {status}
        </div>
      </div>

      <footer>
        <p>Powered by Puppeteer & Node.js</p>
      </footer>
    </div>
  );
}

export default App;
