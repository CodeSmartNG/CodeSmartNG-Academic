import mongoose from "mongoose";

const systemAnnouncementSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true },
    message: { type: String, required: true },
    sentBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    recipientCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export default mongoose.model("SystemAnnouncement", systemAnnouncementSchema);
