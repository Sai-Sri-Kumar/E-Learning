import mongoose, { Schema, Document, Types } from "mongoose";

export type LessonType = "video" | "document" | "image" | "quiz";

export interface LessonAttachment {
  type: "file" | "link";
  name: string;
  url: string;
}

export interface LessonDocument extends Document {
  course: Types.ObjectId;
  title: string;
  type: LessonType;
  description?: string;
  order: number;

  responsible?: Types.ObjectId;

  video?: {
    url: string;
    duration: number; // in seconds
  };

  document?: {
    fileUrl: string;
    allowDownload: boolean;
  };

  image?: {
    imageUrl: string;
    allowDownload: boolean;
  };

  attachments?: LessonAttachment[];

  isPublished: boolean;
}

const LessonSchema = new Schema<LessonDocument>(
  {
    course: {
      type: Schema.Types.ObjectId,
      ref: "Course",
      required: true,
      index: true,
    },

    title: {
      type: String,
      required: true,
      trim: true,
    },

    type: {
      type: String,
      enum: ["video", "document", "image", "quiz"],
      required: true,
    },

    description: {
      type: String,
    },

    order: {
      type: Number,
      default: 0,
    },

    responsible: {
      type: Schema.Types.ObjectId,
      ref: "Admin",
    },

    video: {
      url: { type: String },
      duration: { type: Number },
    },

    document: {
      fileUrl: { type: String },
      allowDownload: { type: Boolean, default: false },
    },

    image: {
      imageUrl: { type: String },
      allowDownload: { type: Boolean, default: false },
    },

    attachments: [
      {
        type: {
          type: String,
          enum: ["file", "link"],
          required: true,
        },
        name: {
          type: String,
          required: true,
        },
        url: {
          type: String,
          required: true,
        },
      },
    ],

    isPublished: {
      type: Boolean,
      default: true,
    },
  },
  { timestamps: true }
);

export const Lesson =
  mongoose.models.Lesson ||
  mongoose.model<LessonDocument>("Lesson", LessonSchema, "Lesson");