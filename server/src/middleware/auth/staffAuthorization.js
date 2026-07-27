// admin and manager both get full access to teams/players/matches/stats;
// only user management (see adminAuthorization.js) stays admin-only
const staffAuthorization = (req, res, next) => {
  try {
    if (!req.userInfo) {
      return res.status(401).json({
        success: false,
        message: "წვდომა აკრძალულია: ტოკენი არ დადასტურდა",
      });
    }

    const { role } = req.userInfo;

    if (role !== "admin" && role !== "manager") {
      return res.status(403).json({
        success: false,
        message: "წვდომა აკრძალულია: მხოლოდ ადმინისტრატორისთვის და მენეჯერისთვის",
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

export default staffAuthorization;
