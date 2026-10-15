import mongoose from "mongoose";

const CategorySchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true },
    description: { type: String, default: "" },
    image: { type: String, default: "" },
    imageAlt: { type: String, default: "" },
    metaTitle: { type: String, default: "" },
    metaDescription: { type: String, default: "" },
    keywords: [{ type: String }],
    parent: { type: mongoose.Schema.Types.ObjectId, ref: "Category", default: null },
  },
  { timestamps: true }
);

// In dev, hot reload keeps the old compiled model (and its old schema), which
// silently drops newly added fields on save. Re-register it so schema changes apply.
if (process.env.NODE_ENV !== "production" && mongoose.models.Category) {
  mongoose.deleteModel("Category");
}

export default mongoose.models.Category || mongoose.model("Category", CategorySchema);
