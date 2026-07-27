import mongoose from "mongoose";

const POSITIONS = [
  "მარცხენა ბურჯი", // Loosehead Prop
  "კვაჭი", // Hooker
  "მარჯვენა ბურჯი", // Tighthead Prop
  "მეორეხაზელი", // Lock
  "დახურული მხარის ფლანკერი", // Blindside Flanker
  "ღია მხარის ფლანკერი", // Openside Flanker
  "8 ნომერი", // Number 8
  "შერკინების ნახევარმცველი", // Scrum-half
  "მგეზავი", // Fly-half
  "მარცხენა ფრთა", // Left Wing
  "მარჯვენა ფრთა", // Right Wing
  "შიდა ცენტრი", // Inside Centre
  "გარე ცენტრი", // Outside Centre
  "ფულბეკი", // Fullback
];

const playerSchema = new mongoose.Schema(
  {
    fullName: { type: String, required: true, trim: true },
    dateOfBirth: { type: Date, required: true },
    nationality: { type: String, trim: true },
    height: { type: Number }, // cm
    weight: { type: Number }, // kg
    preferredPosition: { type: String, enum: POSITIONS },
    secondaryPosition: { type: String, enum: POSITIONS },
    dominantHand: {
      type: String,
      enum: ["მარცხენა", "მარჯვენა", ""],
      default: "",
    },
    kickingFoot: {
      type: String,
      enum: ["მარცხენა", "მარჯვენა", ""],
      default: "",
    },
    rightPassing: { type: Number, min: 0, max: 100 },
    leftPassing: { type: Number, min: 0, max: 100 },
    decisionMaking: { type: Number, min: 0, max: 100 },
    physicality: { type: Number, min: 0, max: 100 },
    currentClub: { type: mongoose.Schema.Types.ObjectId, ref: "Team" },
    previousClubs: [{ type: String, trim: true }],
    photoUrl: { type: String, trim: true },
  },
  {
    timestamps: true,
    toJSON: { virtuals: true },
    toObject: { virtuals: true },
  },
);

playerSchema.virtual("age").get(function () {
  if (!this.dateOfBirth) return null;
  const diff = Date.now() - this.dateOfBirth.getTime();
  return Math.abs(new Date(diff).getUTCFullYear() - 1970);
});

export const PLAYER_POSITIONS = POSITIONS;
export default mongoose.model("Player", playerSchema);
