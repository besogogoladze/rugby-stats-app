import jwt from "jsonwebtoken";
import User from "../../models/User.js";

const authMiddleware = async (req, res, next) => {
  const authHeader = req.headers["authorization"];

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({
      success: false,
      message: "ტოკენი არ არის მოწოდებული ან არასწორი ფორმატია",
    });
  }

  // split the code
  const token = authHeader && authHeader.split(" ")[1];

  if (!token) {
    return res.status(401).json({
      success: false,
      message: "წვდომა შეზღუდულია",
    });
  }

  // decode this token
  try {
    const decodedTokenInfo = jwt.verify(token, process.env.TOKEN_SECRET);

    const user = await User.findById(decodedTokenInfo.userId);
    if (!user) {
      return res.status(401).json({
        success: false,
        message: "წვდომა შეზღუდულია, ტოკენი არ არის მოწოდებული. გთხოვთ, ხელახლა შეხვიდეთ სისტემაში!",
      });
    }
    if (user.deactivation == true) {
      return res.status(403).json({
        success: false,
        message: "მომხმარებელი დეაქტივირებულია",
      });
    }

    req.userInfo = decodedTokenInfo; // role ( admin , user )
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      message: "წვდომა შეზღუდულია, ტოკენი არ არის მოწოდებული. გთხოვთ, ხელახლა შეხვიდეთ სისტემაში!",
    });
  }
};

export default authMiddleware;
