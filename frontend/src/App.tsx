
import { useEffect, useState } from "react";
import {
  getNotes,
  createNote,
  deleteNote,
  type Note,
} from "./services/api";

function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  async function loadNotes() {
    try {
      const data = await getNotes();
      setNotes(data);
      setError("");
    } catch {
      setError("Unable to load notes. Check the backend connection.");
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    let ignore = false;

    async function fetchInitialNotes() {
      try {
        const data = await getNotes();

        if (!ignore) {
          setNotes(data);
          setError("");
        }
      } catch {
        if (!ignore) {
          setError("Unable to load notes. Check the backend connection.");
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    void fetchInitialNotes();

    return () => {
      ignore = true;
    };
  }, []);

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();

    try {
      setError("");
      await createNote({ title, content });
      setTitle("");
      setContent("");
      await loadNotes();
    } catch {
      setError("Unable to create note.");
    }
  }

  async function handleDelete(noteId: number) {
    try {
      setError("");
      await deleteNote(noteId);
      await loadNotes();
    } catch {
      setError("Unable to delete note.");
    }
  }

  return (
    <main>
      <h1>SimpleNotes</h1>
      <p>A simple place to manage your notes.</p>

      <h2>Create a Note</h2>

      <form onSubmit={handleSubmit}>
        <input
          type="text"
          placeholder="Note title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          required
        />

        <textarea
          placeholder="Write your note..."
          value={content}
          onChange={(event) => setContent(event.target.value)}
          required
        />

        <button type="submit">Add Note</button>
      </form>

      <h2>Your Notes</h2>

      {error && <p role="alert">{error}</p>}

      {loading ? (
        <p>Loading notes...</p>
      ) : notes.length === 0 ? (
        <p>No notes available. Create your first note!</p>
      ) : (
        notes.map((note) => (
          <article key={note.id}>
            <h3>{note.title}</h3>
            <p>{note.content}</p>
            <button onClick={() => handleDelete(note.id)}>
              Delete
            </button>
          </article>
        ))
      )}
    </main>
  );
}

export default App;
