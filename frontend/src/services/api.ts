
const API_BASE_URL = import.meta.env.VITE_API_URL;

export interface Note {
  id: number;
  title: string;
  content: string;
}

export interface NoteCreate {
  title: string;
  content: string;
}

export async function getNotes(): Promise<Note[]> {
  const response = await fetch(`${API_BASE_URL}/notes/`);

  if (!response.ok) {
    throw new Error("Failed to fetch notes");
  }

  return response.json();
}

export async function createNote(note: NoteCreate): Promise<Note> {
  const response = await fetch(`${API_BASE_URL}/notes/`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(note),
  });

  if (!response.ok) {
    throw new Error("Failed to create note");
  }

  return response.json();
}

export async function deleteNote(noteId: number): Promise<{ message: string }> {
  const response = await fetch(`${API_BASE_URL}/notes/${noteId}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    throw new Error("Failed to delete note");
  }

  return response.json();
}
