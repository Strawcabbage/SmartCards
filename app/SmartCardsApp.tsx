"use client";

import { useState, type ChangeEvent } from "react";
import { useRouter } from "next/navigation";

type Flashcard = { id?: number; term: string; definition: string };
type Set = { id: number; name: string };

export default function SmartCardsApp() {
  const router = useRouter();

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  async function handleDeleteAccount() {
    if (!confirm("Delete your account? This will permanently remove all your flashcard sets.")) return;
    const res = await fetch("/api/auth/delete", { method: "DELETE" });
    if (res.ok) {
      router.push("/login");
      router.refresh();
    } else {
      alert("Failed to delete account");
    }
  }

  const [text, setText] = useState("");
  const [terms, setTerms] = useState<string[]>([]);
  const [flashcards, setFlashcards] = useState<Flashcard[]>([]);
  const [currentSet, setCurrentSet] = useState<Set | null>(null);
  const [view, setView] = useState<"extract" | "flashcards" | "edit">("extract");
  const [currentCardIndex, setCurrentCardIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function api<T>(path: string, body: unknown): Promise<T> {
    const res = await fetch(path, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok) throw new Error((await res.text()) || res.statusText);
    return res.json() as Promise<T>;
  }

  async function handleExtractAndCreate() {
    if (!text.trim()) return;
    setError(null);
    setBusy(true);
    try {
      const { terms: extracted } = await api<{ terms: string[] }>("/api/extract", {
        text,
      });
      setTerms(extracted);
      if (extracted.length === 0) {
        setError("No terms could be extracted from that text.");
        return;
      }

      const { flashcards: cards } = await api<{ flashcards: Flashcard[] }>(
        "/api/flashcards",
        { terms: extracted }
      );

      const { set } = await api<{ set: Set }>("/api/sets", {
        name: `Set ${new Date().toLocaleString()}`,
      });
      setCurrentSet(set);

      const { flashcards: saved } = await api<{ flashcards: Flashcard[] }>(
        `/api/sets/${set.id}/flashcards`,
        { flashcards: cards }
      );

      setFlashcards(saved);
      setCurrentCardIndex(0);
      setIsFlipped(false);
      setView("flashcards");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setBusy(false);
    }
  }

  async function handleFileUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;
    setError(null);
    setBusy(true);
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/upload", { method: "POST", body: form });
      if (!res.ok) throw new Error(await res.text());
      const data = (await res.json()) as { text: string };
      setText(data.text);
    } catch (e) {
      setError(e instanceof Error ? e.message : "File upload failed");
    } finally {
      setBusy(false);
      event.target.value = "";
    }
  }

  async function handleAddFlashcard() {
    if (!currentSet) {
      setError("Generate a flashcard set first.");
      return;
    }
    try {
      const { flashcards: saved } = await api<{ flashcards: Flashcard[] }>(
        `/api/sets/${currentSet.id}/flashcards`,
        { flashcards: [{ term: "New Term", definition: "New Definition" }] }
      );
      setFlashcards([...flashcards, ...saved]);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Add failed");
    }
  }

  async function handleDeleteFlashcard(index: number) {
    const card = flashcards[index];
    const updated = flashcards.filter((_, i) => i !== index);
    setFlashcards(updated);
    setCurrentCardIndex((idx) => Math.min(idx, Math.max(0, updated.length - 1)));
    if (card.id) {
      try {
        await fetch(`/api/flashcards/${card.id}`, { method: "DELETE" });
      } catch {
        /* swallowed; UI already updated */
      }
    }
  }

  function handleSaveEdit(index: number, term: string, definition: string) {
    const updated = [...flashcards];
    updated[index] = { ...updated[index], term, definition };
    setFlashcards(updated);
  }

  const handleNext = () => {
    setCurrentCardIndex((i) => (i + 1) % flashcards.length);
    setIsFlipped(false);
  };
  const handlePrevious = () => {
    setCurrentCardIndex((i) => (i - 1 + flashcards.length) % flashcards.length);
    setIsFlipped(false);
  };

  return (
    <div className="app-container">
      <div className="content-container">
        <div style={{ textAlign: "center" }}>
          <h1 className="app-title" style={{ margin: 0 }}>SmartCards</h1>
        </div>

        <div className="button-group">
          <button onClick={() => setView("extract")} className="view-button extract">
            Extract Key Terms
          </button>
          <button onClick={() => setView("flashcards")} className="view-button view">
            View Flashcards
          </button>
          <button onClick={() => setView("edit")} className="view-button edit">
            Edit Flashcards
          </button>
        </div>

        {view === "extract" && (
          <div className="section">
            <h2>Input Text to Extract Key Terms</h2>
            <input
              type="file"
              accept=".txt,.pdf,.docx"
              onChange={handleFileUpload}
              className="file-input"
            />
            <textarea
              value={text}
              onChange={(e) => setText(e.target.value)}
              rows={6}
              className="text-input"
              placeholder="Paste text or upload a .txt / .pdf / .docx file..."
            />
            <button
              onClick={handleExtractAndCreate}
              disabled={busy || !text.trim()}
              className="action-button"
            >
              {busy ? "Working..." : "Extract Terms and Create Flashcards"}
            </button>
            {terms.length > 0 && (
              <ul className="term-list">
                {terms.map((term, i) => <li key={i}>{term}</li>)}
              </ul>
            )}
          </div>
        )}

        {view === "flashcards" && (
          <div className="section">
            {flashcards.length === 0 ? (
              <p>No flashcards yet — generate some from the Extract view.</p>
            ) : (
              <>
                <div className="flashcard" onClick={() => setIsFlipped((f) => !f)}>
                  <div className={`flashcard-inner ${isFlipped ? "is-flipped" : ""}`}>
                    <div className="flashcard-front">
                      <p>{flashcards[currentCardIndex].term}</p>
                    </div>
                    <div className="flashcard-back">
                      <p>{flashcards[currentCardIndex].definition}</p>
                    </div>
                  </div>
                </div>
                <div className="card-navigation">
                  <button onClick={handlePrevious} className="nav-button">Previous</button>
                  <button onClick={() => setIsFlipped((f) => !f)} className="nav-button">Flip</button>
                  <button onClick={handleNext} className="nav-button">Next</button>
                </div>
                <p style={{ textAlign: "center", color: "var(--gray)" }}>
                  Card {currentCardIndex + 1} of {flashcards.length}
                </p>
              </>
            )}
          </div>
        )}

        {view === "edit" && (
          <div className="section">
            <h2>Edit Flashcards</h2>
            {flashcards.length === 0 && <p>No flashcards to edit.</p>}
            {flashcards.map((flashcard, index) => (
              <div key={flashcard.id ?? index} className="flashcard-edit">
                <input
                  type="text"
                  value={flashcard.term}
                  onChange={(e) => handleSaveEdit(index, e.target.value, flashcard.definition)}
                  className="text-input"
                  placeholder="Term"
                />
                <textarea
                  value={flashcard.definition}
                  onChange={(e) => handleSaveEdit(index, flashcard.term, e.target.value)}
                  rows={3}
                  className="text-input"
                  placeholder="Definition"
                />
                <button onClick={() => handleDeleteFlashcard(index)} className="delete-button">
                  Delete
                </button>
              </div>
            ))}
            <button onClick={handleAddFlashcard} className="action-button">
              Add New Flashcard
            </button>
          </div>
        )}

        {error && <div className="error-banner">{error}</div>}

        <div style={{ display: "flex", justifyContent: "center", gap: "0.75rem", marginTop: "2rem", paddingTop: "1.5rem", borderTop: "1px solid var(--border, #e5e7eb)" }}>
          <button onClick={handleLogout} className="logout-button">Log Out</button>
          <button
            onClick={handleDeleteAccount}
            className="logout-button"
            style={{ background: "var(--red)" }}
            title="Permanently delete your account and all your sets"
          >
            Delete Account
          </button>
        </div>
      </div>
    </div>
  );
}
