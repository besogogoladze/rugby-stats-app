import User from "../models/User.js";
import {
  signUpSchema,
  signInSchema,
  acceptCodeSchema,
  acceptFPSchema,
} from "../middleware/auth/validators.js";
import { doHashing, doHashValidation, hmacProcess } from "../utils/hashing.js";
import jwt from "jsonwebtoken";
import { transporter } from "../middleware/auth/sendMail.js";
import { otpEmail } from "../utils/emailTemplate.js";

const signUp = async (req, res) => {
  // role is always forced to "user" below - self-registration must never grant admin access
  const { email, password } = req.body;

  try {
    const { error } = signUpSchema.validate(
      { email, password },
      { abortEarly: false },
    );

    if (error) {
      const messages = error.details.map((details) => details.message);
      return res.status(400).json({
        success: false,
        message: "ვალიდაცია ვერ შესრულდა",
        errors: messages,
      });
    }

    // find existing user
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res
        .status(409)
        .json({ success: false, message: "მომხმარებელი უკვე არსებობს!" });
    }

    // hash the password
    const hashedPassword = await doHashing(password, 12);

    // create new user - role is always "user"; admin accounts are created
    // separately via the admin-only /api/users endpoint
    const newUser = await User.create({
      email,
      password: hashedPassword,
      role: "user",
    });

    res.status(201).json({
      success: true,
      message: "თქვენი ანგარიში წარმატებით შეიქმნა",
      user: { id: newUser._id, email: newUser.email },
    });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
const login = async (req, res) => {
  const { email, password } = req.body;

  try {
    // validate input
    const { error } = signInSchema.validate({ email });
    if (error) {
      const messages = error.details.map((details) => details.message);
      return res.status(400).json({
        success: false,
        message: "ვალიდაცია ვერ შესრულდა",
        errors: messages,
      });
    }

    // find user (include deactivation field)
    const existingUser = await User.findOne({ email }).select(
      "+password +role +deactivation",
    );

    if (!existingUser) {
      return res.status(401).json({
        success: false,
        message: "არასწორი ელფოსტა ან პაროლი",
      });
    }

    // block user
    if (existingUser.deactivation === true) {
      return res.status(403).json({
        success: false,
        message: "თქვენი ანგარიში დეაქტივირებულია. გთხოვთ, დაუკავშირდეთ ადმინისტრატორს.",
      });
    }

    // validate password
    const isPasswordValid = await doHashValidation(
      password,
      existingUser.password,
    );

    if (!isPasswordValid) {
      return res.status(401).json({
        success: false,
        message: "არასწორი ელფოსტა ან პაროლი",
      });
    }

    // generate 6-digit verification code
    const codeValue = Math.floor(100000 + Math.random() * 900000).toString();

    // send email
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: existingUser.email,
      subject: "თქვენი დადასტურების კოდი",
      html: otpEmail({
        heading: "შესვლის დადასტურება",
        intro: "სისტემაში შესასვლელად შეიყვანეთ ქვემოთ მოცემული კოდი:",
        code: codeValue,
        expiry: "კოდის ვადა ამოიწურება 5 წუთში.",
      }),
    });

    // hash and store code
    const hashedCodeValue = hmacProcess(
      codeValue,
      process.env.HMAC_VERIFICATION_CODE_SECRET,
    );

    existingUser.verificationCode = hashedCodeValue;
    existingUser.verificationCodeValidation = Date.now();
    await existingUser.save();

    return res.status(200).json({
      success: true,
      message: "დადასტურების კოდი გამოგზავნილია თქვენს ელფოსტაზე. გასაგრძელებლად დაადასტურეთ.",
      email: existingUser.email,
    });
  } catch (error) {
    console.error("Sign in error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const logOut = async (req, res) => {
  res
    .clearCookie("Authorization")
    .status(200)
    .json({ message: "წარმატებით გამოხვედით სისტემიდან" });
};

const verifyCode = async (req, res) => {
  const { email, providedCode } = req.body;

  try {
    // validate input
    const { error } = acceptCodeSchema.validate(
      { email, providedCode },
      { abortEarly: false },
    );
    if (error) {
      const messages = error.details.map((details) => details.message);
      return res.status(400).json({
        success: false,
        message: "ვალიდაცია ვერ შესრულდა",
        errors: messages,
      });
    }

    // find user
    const existingUser = await User.findOne({ email }).select(
      "+verificationCode +verificationCodeValidation +role",
    );
    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: "მომხმარებელი არ არსებობს",
      });
    }

    // ensure code exists
    if (
      !existingUser.verificationCode ||
      !existingUser.verificationCodeValidation
    ) {
      return res.status(400).json({
        success: false,
        message: "დადასტურების კოდი ვერ მოიძებნა. გთხოვთ, ხელახლა შეხვიდეთ სისტემაში.",
      });
    }

    // check code expiration (5 min)
    if (Date.now() - existingUser.verificationCodeValidation > 5 * 60 * 1000) {
      return res.status(400).json({
        success: false,
        message: "დადასტურების კოდს ვადა გაუვიდა. გთხოვთ, ხელახლა შეხვიდეთ სისტემაში.",
      });
    }

    // verify code
    const hashedCodeValue = hmacProcess(
      providedCode.toString(),
      process.env.HMAC_VERIFICATION_CODE_SECRET,
    );
    if (hashedCodeValue !== existingUser.verificationCode) {
      return res.status(400).json({
        success: false,
        message: "არასწორი დადასტურების კოდი.",
      });
    }

    // clear code data
    existingUser.verificationCode = undefined;
    existingUser.verificationCodeValidation = undefined;
    await existingUser.save();

    // generate JWT
    if (!process.env.TOKEN_SECRET) {
      console.error("Missing TOKEN_SECRET in environment variables");
      return res.status(500).json({
        success: false,
        message: "სერვერის კონფიგურაციის შეცდომა",
      });
    }

    const jwtToken = jwt.sign(
      {
        userId: existingUser._id,
        email: existingUser.email,
        role: existingUser.role,
        deactivation: existingUser.deactivation,
      },
      process.env.TOKEN_SECRET,
      { expiresIn: "12h" },
    );

    return res.status(200).json({
      deactivation: existingUser.deactivation,
      success: true,
      message: "შესვლა წარმატებულია",
      token: jwtToken,
    });
  } catch (error) {
    console.error("Verification error:", error);
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

const forgotPassword = async (req, res) => {
  const email = req.body.email;
  try {
    const existingUser = await User.findOne({ email });
    if (!existingUser) {
      return res.status(404).json({ message: "მომხმარებელი არ არსებობს" });
    }

    const codeValue = Math.floor(100000 + Math.random() * 900000).toString();

    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: existingUser.email,
      subject: "პაროლის აღდგენის კოდი",
      html: otpEmail({
        heading: "პაროლის აღდგენა",
        intro: "პაროლის აღსადგენად შეიყვანეთ ქვემოთ მოცემული კოდი:",
        code: codeValue,
        expiry: "კოდის ვადა ამოიწურება 5 წუთში.",
      }),
    });

    const hashedCodeValue = hmacProcess(
      codeValue,
      process.env.HMAC_VERIFICATION_CODE_SECRET,
    );
    existingUser.forgotPasswordCode = hashedCodeValue;
    existingUser.forgotPasswordCodeValidation = Date.now();
    await existingUser.save();

    res.status(200).json({
      success: true,
      message: "პაროლის აღდგენის კოდი გამოგზავნილია მისამართზე " + email,
    });
    // res.status(200).json({ message: " Password reset link sent to " + email });
  } catch (error) {
    res.status(500).json({ success: false, message: "სერვერის შიდა შეცდომა" });
  }
};

const verifyForgotPassword = async (req, res) => {
  const { email, providedCode, newPassword } = req.body;
  try {
    const { error } = acceptFPSchema.validate({
      email,
      providedCode,
      newPassword,
    });

    if (error) {
      const messages = error.details.map((details) => details.message);
      return res.status(400).json({
        success: false,
        message: "ვალიდაცია ვერ შესრულდა",
        errors: messages,
      });
    }

    const codeValue = providedCode.toString();
    const existingUser = await User.findOne({ email }).select(
      "+forgotPasswordCode +forgotPasswordCodeValidation",
    );

    if (!existingUser) {
      return res
        .status(404)
        .json({ success: false, message: "მომხმარებელი არ არსებობს" });
    }

    if (
      !existingUser.forgotPasswordCode ||
      !existingUser.forgotPasswordCodeValidation
    ) {
      return res.status(400).json({
        success: false,
        message: "პაროლის აღდგენის კოდი ვერ მოიძებნა. გთხოვთ, მოითხოვეთ ახალი.",
      });
    }

    if (
      Date.now() - existingUser.forgotPasswordCodeValidation >
      5 * 60 * 1000
    ) {
      // 5 minutes expires
      return res.status(400).json({
        success: false,
        message: "კოდს ვადა გაუვიდა. გთხოვთ, მოითხოვეთ ახალი.",
      });
    }

    const hashedCodeValue = hmacProcess(
      codeValue,
      process.env.HMAC_VERIFICATION_CODE_SECRET,
    );

    if (hashedCodeValue === existingUser.forgotPasswordCode) {
      const hashedNewPassword = await doHashing(newPassword, 12);
      existingUser.password = hashedNewPassword;
      existingUser.forgotPasswordCode = undefined;
      existingUser.forgotPasswordCodeValidation = undefined;
      await existingUser.save();
      return res.status(200).json({
        success: true,
        message: "პაროლი წარმატებით აღდგა",
      });
    }
    return res.status(400).json({
      success: false,
      message: "არასწორი პაროლის აღდგენის კოდი",
    });

    // res.status(200).json({
    //   success: true,
    //   message: " Verification code is valid ",
    //   // email: email,
    //   // code: code,
    // });
  } catch (error) {
    console.log(error);
    res
      .status(500)
      .json({ success: false, message: "მოულოდნელი სერვერის შეცდომა" });
  }
};

const changePassword = async (req, res) => {
  try {
    const userEmail = req.userInfo.email;

    const existingUser = await User.findOne({ email: userEmail });
    if (!existingUser) {
      return res.status(404).json({
        success: false,
        message: "მომხმარებელი ვერ მოიძებნა",
      });
    }

    // Generate code
    const codeValue = Math.floor(100000 + Math.random() * 900000).toString();

    // Send email
    await transporter.sendMail({
      from: process.env.EMAIL_USER,
      to: existingUser.email,
      subject: "პაროლის შეცვლის კოდი",
      html: otpEmail({
        heading: "პაროლის შეცვლა",
        intro: "პაროლის შესაცვლელად შეიყვანეთ ქვემოთ მოცემული კოდი:",
        code: codeValue,
        expiry: "კოდის ვადა ამოიწურება 5 წუთში.",
      }),
    });

    // Hash code
    const hashedCodeValue = hmacProcess(
      codeValue,
      process.env.HMAC_VERIFICATION_CODE_SECRET,
    );
    existingUser.changePasswordCode = hashedCodeValue;
    existingUser.changePasswordCodeValidation = Date.now();

    await existingUser.save();

    res.status(200).json({
      success: true,
      message: `პაროლის შეცვლის კოდი გამოგზავნილია მისამართზე ${userEmail}`,
    });
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message });
  }
};

const verifyChangePassword = async (req, res) => {
  try {
    const { newPassword, providedCode } = req.body;
    const email = req.userInfo.email;
    const { error } = acceptFPSchema.validate({
      email,
      providedCode,
      newPassword,
    });
    if (error) {
      const messages = error.details.map((d) => d.message);
      return res.status(400).json({
        success: false,
        message: "ვალიდაცია ვერ შესრულდა",
        errors: messages,
      });
    }

    const codeValue = providedCode.toString();
    const existingUser = await User.findOne({ email: email }).select(
      "+changePasswordCode +changePasswordCodeValidation",
    );

    if (!existingUser) {
      return res
        .status(404)
        .json({ success: false, message: "მომხმარებელი არ არსებობს" });
    }

    if (
      !existingUser.changePasswordCode ||
      !existingUser.changePasswordCodeValidation
    ) {
      return res.status(400).json({
        success: false,
        message: "პაროლის შეცვლის კოდი ვერ მოიძებნა. გთხოვთ, მოითხოვეთ ახალი.",
      });
    }

    if (
      Date.now() - existingUser.changePasswordCodeValidation >
      5 * 60 * 1000
    ) {
      return res.status(400).json({
        success: false,
        message: "კოდს ვადა გაუვიდა. გთხოვთ, მოითხოვეთ ახალი.",
      });
    }

    const hashedCodeValue = hmacProcess(
      codeValue,
      process.env.HMAC_VERIFICATION_CODE_SECRET,
    );
    if (hashedCodeValue === existingUser.changePasswordCode) {
      const hashedNewPassword = await doHashing(newPassword, 12);
      existingUser.password = hashedNewPassword;
      existingUser.changePasswordCode = undefined;
      existingUser.changePasswordCodeValidation = undefined;
      await existingUser.save();

      return res.status(200).json({
        success: true,
        message: "პაროლი წარმატებით შეიცვალა",
      });
    }

    return res
      .status(400)
      .json({ success: false, message: "არასწორი პაროლის შეცვლის კოდი" });
  } catch (error) {
    console.error(error);
    res.status(400).json({ message: error.message });
  }
};

export {
  signUp,
  login,
  logOut,
  forgotPassword,
  verifyForgotPassword,
  changePassword,
  verifyChangePassword,
  verifyCode,
};
