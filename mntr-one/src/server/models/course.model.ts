import mongoose, { Schema, Document, Types } from "mongoose";

export type LessonType = "video" | "document" | "image";
export type VisibilityType = "everyone" | "signed_in";
export type AccessRuleType = "open" | "invitation" | "payment";

const LessonSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    duration: { type: Number, required: true }, 
    type: {
      type: String,
      enum: ["video", "document", "image"],
      required: true,
    },
    contentUrl: { type: String, required: true },
    description: { type: String },
    links: [{ type: String }],
  },
  { _id: true }
);

/* ---------------- SECTION ---------------- */
const SectionSchema = new Schema(
  {
    title: { type: String, required: true, trim: true },
    lessons: [LessonSchema],
  },
  { _id: true }
);

/* ---------------- COURSE ---------------- */
export interface CourseDocument extends Document {
  title: string;
  caption?: string;
  description?: string;
  tags: string[];
  coverImage?: string;

  published: boolean;
  visibility: VisibilityType;
  accessRule: AccessRuleType;
  price?: number;

  curriculum: typeof SectionSchema[];
  totalLessons: number;
  totalDuration: number;

  viewsCount: number;
  courseAdmin: Types.ObjectId;

  createdAt: Date;
  updatedAt: Date;
}

const CourseSchema = new Schema<CourseDocument>(
  {
    title: { type: String, required: true, trim: true },
    caption: { type: String, trim: true },
    description: { type: String },

    tags: [{ type: String, trim: true }],
    coverImage: { type: String },

    published: { type: Boolean, default: false },

    visibility: {
      type: String,
      enum: ["everyone", "signed_in"],
      default: "everyone",
    },

    accessRule: {
      type: String,
      enum: ["open", "invitation", "payment"],
      default: "open",
    },

    price: {
      type: Number,
      min: 0,
      required() {
        return this.accessRule === "payment";
      },
    },

    curriculum: [SectionSchema],

    totalLessons: { type: Number, default: 0 },
    totalDuration: { type: Number, default: 0 }, // minutes

    viewsCount: { type: Number, default: 0 },

    courseAdmin: {
      type: Schema.Types.ObjectId,
      ref: "Admin",
      required: true,
    },
  },
  { timestamps: true }
);

export const Course =
  mongoose.models.Course ||
  mongoose.model<CourseDocument>("Course", CourseSchema,"course");
