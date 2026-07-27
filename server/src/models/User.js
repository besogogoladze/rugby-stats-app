import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: false,
    },
    email: {
      type: String,
      required: [true, "ელფოსტა სავალდებულოა"],
      unique: [true, "ელფოსტა უნდა იყოს უნიკალური"],
    },
    password: {
      type: String,
      required: [true, "პაროლი სავალდებულოა"],
      minlength: 8,
      trim: true,
      select: false,
    },
    role: {
      type: String,
      enum: ["user", "admin", "manager"],
      default: "user",
      select: false,
    },
    deactivation: {
      type: Boolean,
      default: false,
    },
    verificationCode: {
      type: String,
      select: false,
    },
    verificationCodeValidation: {
      type: Number,
      select: false,
    },
    forgotPasswordCode: {
      type: String,
      select: false,
    },
    forgotPasswordCodeValidation: {
      type: Number,
      select: false,
    },
    changePasswordCode: {
      type: String,
      select: false,
    },
    changePasswordCodeValidation: {
      type: Number,
      select: false,
    }
  },
  { timestamps: true },
);

const User = mongoose.model("User", userSchema);
export default User;
