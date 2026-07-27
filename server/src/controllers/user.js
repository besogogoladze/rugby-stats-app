// create a user account on behalf of someone (admin only)

import { transporter } from "../middleware/auth/sendMail.js";
import User from "../models/User.js";
import { doHashing } from "../utils/hashing.js";
import { newAccountEmail } from "../utils/emailTemplate.js";

const createUser = async (req, res) => {
  try {
    const { name, email, role } = req.body;

    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        message: "იმეილი უკვე გამოყენებულია",
      });
    }

    const plainPassword = generatePasswordRandomly();
    const hashedPassword = await doHashing(plainPassword, 12);

    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      role: ["admin", "manager"].includes(role) ? role : "user",
    });

    await newUser.save();

    // Send email
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: newUser.email,
      subject: `ახალი მომხმარებელი შეიქმნა - ${newUser.email}`,
      html: newAccountEmail({ email: newUser.email, password: plainPassword }),
    });

    return res.status(201).json({
      success: true,
      message: "მომხმარებელი წარმატებით შეიქმნა",
      data: {
        id: newUser._id,
        name: newUser.name,
        role: newUser.role,
        password: plainPassword,
        email: newUser.email,
      },
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

function generatePasswordRandomly(length = 12) {
  if (length < 8) length = 8;

  const lowercase = "abcdefghijklmnopqrstuvwxyz";
  const uppercase = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
  const numbers = "0123456789";
  const special = "!@#$%^&*()-_=+[]{}|;:,.<>/?";

  // be sure at least one of each
  let password = "";
  password += lowercase[Math.floor(Math.random() * lowercase.length)];
  password += uppercase[Math.floor(Math.random() * uppercase.length)];
  password += numbers[Math.floor(Math.random() * numbers.length)];
  password += special[Math.floor(Math.random() * special.length)];

  // add  the rest randomly
  const allChars = lowercase + uppercase + numbers + special;
  for (let i = 4; i < length; i++) {
    password += allChars[Math.floor(Math.random() * allChars.length)];
  }

  // shuffle to remove predictable order
  password = password
    .split("")
    .sort(() => 0.5 - Math.random())
    .join("");

  return password;
}

// delete user by admin (not others)
const deleteUser = async (req, res) => {
  try {
    
    const { id } = req.params;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "მომხმარებელი ვერ მოიძებნა",
      });
    }

    if (user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "ადმინისტრატორის წაშლა არ შეიძლება",
      });
    }

    await User.findByIdAndDelete(id);

    return res.status(200).json({
      success: true,
      message: "მომხმარებელი წარმატებით წაიშალა",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// update user info by user
const updateUserInfo = async (req, res) => {
  try {
    const userId = req.userInfo.userId;
    const { name, email } = req.body;

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { name, email },
      { new: true, runValidators: true },
    ).select("-password");

    return res.status(200).json({
      success: true,
      message: "მომხმარებლის ინფორმაცია წარმატებით განახლდა",
      data: updatedUser,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// list all users ( by admin )
const listUsers = async (req, res) => {
  try {
    const users = await User.find({ role: { $ne: "admin" } }) // exclude admins
      .select("name email role deactivation createdAt updatedAt");

    return res.status(200).json({
      success: true,
      message: "მომხმარებლები წარმატებით მოიძებნა",
      data: users,
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};
// deactivate user by admin (blocks future logins)
const deactivateUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "მომხმარებელი ვერ მოიძებნა",
      });
    }

    if (user.role === "admin") {
      return res.status(403).json({
        success: false,
        message: "ადმინის დეაქტივაცია არ შეიძლება",
      });
    }

    user.deactivation = true;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "მომხმარებელი წარმატებით დეაქტივირდა",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

// reactivate a previously deactivated user (by admin)
const reactivationUser = async (req, res) => {
  try {
    const { id } = req.params;

    const user = await User.findById(id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: "მომხმარებელი ვერ მოიძებნა",
      });
    }

    user.deactivation = false;
    await user.save();

    return res.status(200).json({
      success: true,
      message: "მომხმარებელი წარმატებით გააქტიურდა",
    });
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export {
  createUser,
  listUsers,
  deleteUser,
  updateUserInfo,
  deactivateUser,
  reactivationUser,
};
