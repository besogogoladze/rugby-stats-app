import mongoose from "mongoose";

// Stores one player's individual attacking/defensive stats for a single match.
// Player "matches played" / "minutes played" totals are derived by aggregating
// these records rather than stored redundantly on the Player document.
const playerMatchStatSchema = new mongoose.Schema(
  {
    player: { type: mongoose.Schema.Types.ObjectId, ref: "Player", required: true },
    match: { type: mongoose.Schema.Types.ObjectId, ref: "Match", required: true },
    team: { type: mongoose.Schema.Types.ObjectId, ref: "Team", required: true },

    minutesPlayed: { type: Number, default: 0 },

    // Attacking
    triesScored: { type: Number, default: 0 },
    handlingErrors: { type: Number, default: 0 },
    pointsScored: { type: Number, default: 0 },

    // Defensive
    tacklesAttempted: { type: Number, default: 0 },
    tacklesCompleted: { type: Number, default: 0 },
    missedTackles: { type: Number, default: 0 },
    dominantTackles: { type: Number, default: 0 },
    defensivePenaltiesConceded: { type: Number, default: 0 },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
);

playerMatchStatSchema.virtual("tackleSuccessPercentage").get(function () {
  if (!this.tacklesAttempted) return 0;
  return Math.round((this.tacklesCompleted / this.tacklesAttempted) * 1000) / 10;
});

playerMatchStatSchema.index({ player: 1, match: 1 }, { unique: true });

export default mongoose.model("PlayerMatchStat", playerMatchStatSchema);
