import { useEffect, useMemo, useState } from "react";
import { Loader2, Pencil, Plus, Search, StickyNote, Trash2, X } from "lucide-react";
import { apiFetch } from "../../lib/api";

const TAGS = ["General", "React", "JavaScript", "HTML", "CSS", "Node.js", "SQL"];
const emptyDraft = { id: null, title: "", content: "", tag: "General" };

const fieldClass =
  "w-full rounded-lg border border-slate-700 bg-slate-950 px-4 py-3 text-white outline-none transition focus:border-cyan-400";

function formatDate(value) {
  return new Date(value).toLocaleDateString(undefined, {
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

function Notes() {
  const [notes, setNotes] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [tagFilter, setTagFilter] = useState("All");
  const [draft, setDraft] = useState(null);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    apiFetch("/api/notes")
      .then((data) => setNotes(data.notes))
      .catch((requestError) => setError(requestError.message))
      .finally(() => setIsLoading(false));
  }, []);

  const visibleNotes = useMemo(() => {
    const term = search.trim().toLowerCase();

    return notes.filter((note) => {
      const matchesTag = tagFilter === "All" || note.tag === tagFilter;
      const matchesSearch =
        !term ||
        note.title.toLowerCase().includes(term) ||
        note.content.toLowerCase().includes(term);

      return matchesTag && matchesSearch;
    });
  }, [notes, search, tagFilter]);

  const updateDraft = (field, value) => {
    setDraft((current) => ({ ...current, [field]: value }));
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setError("");
    setIsSaving(true);

    const body = { title: draft.title, content: draft.content, tag: draft.tag };

    try {
      if (draft.id) {
        const data = await apiFetch(`/api/notes/${draft.id}`, { method: "PUT", body });
        setNotes((current) => [data.note, ...current.filter((note) => note.id !== draft.id)]);
      } else {
        const data = await apiFetch("/api/notes", { method: "POST", body });
        setNotes((current) => [data.note, ...current]);
      }

      setDraft(null);
    } catch (requestError) {
      setError(requestError.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async (note) => {
    if (!window.confirm(`Delete "${note.title}"?`)) {
      return;
    }

    setError("");

    try {
      await apiFetch(`/api/notes/${note.id}`, { method: "DELETE" });
      setNotes((current) => current.filter((item) => item.id !== note.id));

      if (draft?.id === note.id) {
        setDraft(null);
      }
    } catch (requestError) {
      setError(requestError.message);
    }
  };

  return (
    <div className="mx-auto max-w-6xl">
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="flex items-center gap-2 text-sm font-medium text-cyan-400">
            <StickyNote size={18} />
            My Notes
          </p>
          <h1 className="mt-2 text-3xl font-bold text-white">Notes</h1>
          <p className="mt-2 text-slate-400">
            Keep your own notes, tricks and answers in one place.
          </p>
        </div>

        <button
          type="button"
          onClick={() => setDraft(emptyDraft)}
          className="inline-flex items-center justify-center gap-2 rounded-lg bg-cyan-500 px-5 py-3 font-semibold text-white transition hover:bg-cyan-600"
        >
          <Plus size={18} />
          New Note
        </button>
      </div>

      {draft && (
        <form
          onSubmit={handleSave}
          className="mb-8 rounded-xl border border-cyan-500/40 bg-slate-900 p-6 shadow-xl"
        >
          <div className="mb-4 flex items-center justify-between">
            <h2 className="text-lg font-semibold text-white">
              {draft.id ? "Edit Note" : "New Note"}
            </h2>
            <button
              type="button"
              onClick={() => setDraft(null)}
              aria-label="Close"
              className="text-slate-400 hover:text-white"
            >
              <X size={20} />
            </button>
          </div>

          <div className="grid gap-4 sm:grid-cols-[1fr_200px]">
            <input
              type="text"
              required
              maxLength={120}
              value={draft.title}
              onChange={(event) => updateDraft("title", event.target.value)}
              placeholder="Title, e.g. useEffect cleanup"
              className={fieldClass}
              autoFocus
            />
            <select
              value={draft.tag}
              onChange={(event) => updateDraft("tag", event.target.value)}
              className={fieldClass}
            >
              {TAGS.map((tag) => (
                <option key={tag} value={tag}>
                  {tag}
                </option>
              ))}
            </select>
          </div>

          <textarea
            rows={8}
            maxLength={10000}
            value={draft.content}
            onChange={(event) => updateDraft("content", event.target.value)}
            placeholder="Write your note..."
            className={`${fieldClass} mt-4`}
          />

          <div className="mt-4 flex gap-3">
            <button
              type="submit"
              disabled={isSaving}
              className="inline-flex items-center gap-2 rounded-lg bg-cyan-500 px-5 py-2 font-semibold text-white transition hover:bg-cyan-600 disabled:opacity-60"
            >
              {isSaving && <Loader2 size={16} className="animate-spin" />}
              Save
            </button>
            <button
              type="button"
              onClick={() => setDraft(null)}
              className="rounded-lg border border-slate-700 px-5 py-2 text-slate-300 hover:border-slate-500"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="mb-6 flex flex-col gap-4 sm:flex-row">
        <div className="flex flex-1 items-center gap-3 rounded-lg border border-slate-800 bg-slate-900 px-4 py-3">
          <Search size={18} className="text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search notes..."
            className="w-full bg-transparent text-white outline-none"
          />
        </div>

        <select
          value={tagFilter}
          onChange={(event) => setTagFilter(event.target.value)}
          className="rounded-lg border border-slate-800 bg-slate-900 px-4 py-3 text-white outline-none focus:border-cyan-400 sm:w-48"
        >
          <option value="All">All tags</option>
          {TAGS.map((tag) => (
            <option key={tag} value={tag}>
              {tag}
            </option>
          ))}
        </select>
      </div>

      {error && (
        <div className="mb-6 rounded-lg border border-red-500/40 bg-red-500/10 p-4 text-red-200">
          {error}
        </div>
      )}

      {isLoading ? (
        <p className="flex items-center gap-2 text-slate-400">
          <Loader2 size={18} className="animate-spin" />
          Loading notes...
        </p>
      ) : visibleNotes.length === 0 ? (
        <div className="rounded-xl border border-dashed border-slate-700 p-10 text-center text-slate-400">
          {notes.length === 0
            ? "No notes yet. Click \"New Note\" to write your first one."
            : "No notes match your search."}
        </div>
      ) : (
        <div className="grid gap-5 md:grid-cols-2 xl:grid-cols-3">
          {visibleNotes.map((note) => (
            <article
              key={note.id}
              className="flex flex-col rounded-xl border border-slate-800 bg-slate-900 p-5"
            >
              <div className="flex items-start justify-between gap-3">
                <h2 className="text-lg font-semibold text-white break-words">{note.title}</h2>
                <span className="shrink-0 rounded-full bg-cyan-500/10 px-3 py-1 text-xs text-cyan-300">
                  {note.tag}
                </span>
              </div>

              <p className="mt-3 flex-1 whitespace-pre-wrap break-words text-sm leading-relaxed text-slate-300 line-clamp-6">
                {note.content || <span className="italic text-slate-500">No content</span>}
              </p>

              <div className="mt-4 flex items-center justify-between border-t border-slate-800 pt-4">
                <span className="text-xs text-slate-500">Updated {formatDate(note.updatedAt)}</span>
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setDraft({ id: note.id, title: note.title, content: note.content, tag: note.tag });
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    aria-label={`Edit ${note.title}`}
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-cyan-400"
                  >
                    <Pencil size={16} />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(note)}
                    aria-label={`Delete ${note.title}`}
                    className="rounded-lg p-2 text-slate-400 hover:bg-slate-800 hover:text-red-400"
                  >
                    <Trash2 size={16} />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}

export default Notes;
