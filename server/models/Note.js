import mongoose from "mongoose";

export const NOTE_TAGS = ["General", "React", "JavaScript", "HTML", "CSS", "Node.js", "SQL"];

const noteSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    content: {
      type: String,
      default: "",
      maxlength: 10000,
    },
    tag: {
      type: String,
      enum: NOTE_TAGS,
      default: "General",
    },
  },
  { timestamps: true }
);

const Note = mongoose.model("Note", noteSchema);

export default Note;
