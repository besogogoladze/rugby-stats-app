import multer from "multer";
import path from "path";

const storage = multer.memoryStorage();

const badRequest = (message) => {
  const err = new Error(message);
  err.status = 400;
  return err;
};

const fileFilter = (req, file, cb) => {
  const allowed = [".jpg", ".jpeg", ".png", ".webp"];
  const ext = path.extname(file.originalname).toLowerCase();
  if (!allowed.includes(ext)) {
    return cb(badRequest("დაშვებულია მხოლოდ .jpg, .jpeg, .png, .webp ფორმატის სურათები"));
  }
  cb(null, true);
};

export const upload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 5 * 1024 * 1024 },
});

export const setUploadFolder = (folder) => (req, res, next) => {
  req.uploadFolder = folder;
  next();
};
