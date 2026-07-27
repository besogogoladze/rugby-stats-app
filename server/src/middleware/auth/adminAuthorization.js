const adminAuthorization = (req, res, next) => {
  try {
    if (!req.userInfo) {
      return res.status(401).json({
        success: false,
        message: "წვდომა აკრძალულია: ტოკენი არ დადასტურდა",
      });
    }

    // check user role
    const { role } = req.userInfo;

    if (role != "admin") {
      return res.status(403).json({
        success: false,
        message: "წვდომა აკრძალულია: მხოლოდ ადმინისტრატორისთვის",
      });
    }

    next();
  } catch (error) {
    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

export default adminAuthorization;
