export const IMAGE_ACCEPT = ".jpg,.jpeg,.png,.webp";
export const MAX_IMAGE_SIZE_MB = 5;

const ALLOWED_IMAGE_EXTENSIONS = ["jpg", "jpeg", "png", "webp"];

// Returns an error message when the file can't be uploaded, otherwise null.
// Mirrors the server-side check in server/src/middleware/upload.js
export const validateImageFile = (file) => {
  const ext = file.name.split(".").pop()?.toLowerCase();
  if (!ALLOWED_IMAGE_EXTENSIONS.includes(ext)) {
    return "დაშვებულია მხოლოდ .JPG, .JPEG, .PNG და .WEBP ფორმატის სურათები";
  }
  if (file.size > MAX_IMAGE_SIZE_MB * 1024 * 1024) {
    return `სურათის ზომა არ უნდა აღემატებოდეს ${MAX_IMAGE_SIZE_MB}MB-ს`;
  }
  return null;
};

export const PLAYER_POSITIONS = [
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
