import mongoose from "mongoose";

const teamSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, unique: true, trim: true },
    country: { type: String, trim: true },
    founded: { type: Number },
    logoUrl: { type: String, trim: true },
    players: [{ type: mongoose.Schema.Types.ObjectId, ref: "Player" }],
    matches: [{ type: mongoose.Schema.Types.ObjectId, ref: "Match" }],
  },
  { timestamps: true }
);

export default mongoose.model("Team", teamSchema);
