import multer from "multer";
import fs from "fs";

// =========================
// CREATE UPLOADS FOLDER
// =========================
if (!fs.existsSync("uploads")) {
  fs.mkdirSync("uploads");
}

// =========================
// STORAGE
// =========================
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },

  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  },
});

// =========================
// FILE FILTER
// =========================
const fileFilter = (req, file, cb) => {
  // Allow images
  if (file.mimetype.startsWith("image/")) {
    cb(null, true);
  }

  // Allow PDF
  else if (file.mimetype === "application/pdf") {
    cb(null, true);
  }

  // Reject everything else
  else {
    cb(
      new Error("Only image files and PDF files are allowed"),
      false
    );
  }
};

// =========================
// MULTER
// =========================
export default multer({
  storage,
  fileFilter,
});