import mongoose from "mongoose";
import Note, { NOTE_TAGS } from "../models/Note.js";

const MAX_NOTES_PER_USER = 500;

function toSafeNote(note) {
  return {
    id: note._id,
    title: note.title,
    content: note.content,
    tag: note.tag,
    createdAt: note.createdAt,
    updatedAt: note.updatedAt,
  };
}

function readNoteInput(body) {
  const title = String(body.title || "").trim();
  const content = String(body.content || "");
  const tag = String(body.tag || "General").trim();

  if (!title) {
    return { error: "Title is required." };
  }

  if (title.length > 120) {
    return { error: "Title must be 120 characters or less." };
  }

  if (content.length > 10000) {
    return { error: "Note must be 10,000 characters or less." };
  }

  if (!NOTE_TAGS.includes(tag)) {
    return { error: "Invalid tag." };
  }

  return { note: { title, content, tag } };
}

async function findOwnNote(req, res) {
  if (!mongoose.isValidObjectId(req.params.id)) {
    res.status(404).json({ message: "Note not found." });
    return null;
  }

  const note = await Note.findOne({ _id: req.params.id, user: req.user._id });

  if (!note) {
    res.status(404).json({ message: "Note not found." });
    return null;
  }

  return note;
}

export async function listNotes(req, res) {
  try {
    const notes = await Note.find({ user: req.user._id }).sort({ updatedAt: -1 });
    return res.json({ notes: notes.map(toSafeNote) });
  } catch (error) {
    console.error("Loading notes failed:", error.message);
    return res.status(500).json({ message: "Unable to load notes." });
  }
}

export async function createNote(req, res) {
  const { note, error } = readNoteInput(req.body);

  if (error) {
    return res.status(400).json({ message: error });
  }

  try {
    const count = await Note.countDocuments({ user: req.user._id });

    if (count >= MAX_NOTES_PER_USER) {
      return res.status(400).json({ message: `You can save up to ${MAX_NOTES_PER_USER} notes.` });
    }

    const created = await Note.create({ ...note, user: req.user._id });
    return res.status(201).json({ note: toSafeNote(created) });
  } catch (error) {
    console.error("Creating note failed:", error.message);
    return res.status(500).json({ message: "Unable to save note." });
  }
}

export async function updateNote(req, res) {
  const { note: input, error } = readNoteInput(req.body);

  if (error) {
    return res.status(400).json({ message: error });
  }

  try {
    const note = await findOwnNote(req, res);

    if (!note) {
      return undefined;
    }

    Object.assign(note, input);
    await note.save();

    return res.json({ note: toSafeNote(note) });
  } catch (error) {
    console.error("Updating note failed:", error.message);
    return res.status(500).json({ message: "Unable to update note." });
  }
}

export async function deleteNote(req, res) {
  try {
    const note = await findOwnNote(req, res);

    if (!note) {
      return undefined;
    }

    await note.deleteOne();
    return res.json({ success: true });
  } catch (error) {
    console.error("Deleting note failed:", error.message);
    return res.status(500).json({ message: "Unable to delete note." });
  }
}
