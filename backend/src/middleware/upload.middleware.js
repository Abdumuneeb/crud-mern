import multer from "multer";
import path from "path";
import fs from "fs";

const uploadDir = "src/uploads/chat";

// Create upload folder if it does not exist
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Store files locally
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    // Example: chat-1720000000000-123456.png
    const uniqueName = `chat-${Date.now()}-${Math.round(
      Math.random() * 1e9,
    )}${path.extname(file.originalname)}`;

    cb(null, uniqueName);
  },
});

// Only allow image and PDF
const fileFilter = (req, file, cb) => {
  const allowedMimeTypes = [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/jpg",
    "application/pdf",
  ];

  if (!allowedMimeTypes.includes(file.mimetype)) {
    return cb(new Error("Only image and PDF files are allowed"), false);
  }

  cb(null, true);
};

export const chatUpload = multer({
  storage,
  fileFilter,

  // 5 MB file size limit
  limits: {
    fileSize: 5 * 1024 * 1024,
    files: 3,
  },
});
