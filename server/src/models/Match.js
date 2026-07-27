import mongoose from "mongoose";

const matchSchema = new mongoose.Schema(
  {
    team: { type: mongoose.Schema.Types.ObjectId, ref: "Team", required: true },
    date: { type: Date, required: true },
    opponent: { type: String, required: true, trim: true },
    yellowCards: { type: Number, default: 0 },
    redCards: { type: Number, default: 0 },
    scrumsWon: { type: Number, default: 0 },
    scrumsLost: { type: Number, default: 0 },
    lineoutsWon: { type: Number, default: 0 },
    lineoutsStolen: { type: Number, default: 0 },
    score: {
      team: { type: Number, default: 0 },
      opponent: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

matchSchema.virtual("result").get(function () {
  if (this.score.team > this.score.opponent) return "Win";
  if (this.score.team < this.score.opponent) return "Loss";
  return "Draw";
});

matchSchema.set("toJSON", { virtuals: true });
matchSchema.set("toObject", { virtuals: true });

export default mongoose.model("Match", matchSchema);
