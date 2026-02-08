import mongoose, { Schema, Document } from "mongoose";

export interface AdminDocument extends Document {
  email: string;
  password: string;
  role: "admin" | "instructor";
  courses: string[];
  comparePassword(candidate: string): Promise<boolean>;
}

const AdminSchema = new Schema<AdminDocument>(
  {
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
      minlength: 6,
    },
    role: {
      type: String,
      enum: ["admin", "instructor"],
      required: true,
    },
    courses: {
      type: [String],
      default: [],
    },
  },
  { timestamps: true }
);

AdminSchema.pre("save", async function () {
  if (!this.isModified("password")) return;

  this.password = await Bun.password.hash(this.password, {
    algorithm: "argon2id",
    memoryCost: 19456,
    timeCost: 2,
  });
});

AdminSchema.methods.comparePassword = async function (
  candidate: string
): Promise<boolean> {
  return Bun.password.verify(candidate, this.password);
};

export const Admin =
  mongoose.models.Admin ||
  mongoose.model<AdminDocument>("Admin", AdminSchema, "Admin");
