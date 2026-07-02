import multer from "multer";
import { CloudinaryStorage } from "multer-storage-cloudinary";
import cloudinary from "../config/Cloudinary.js";

// =========================
// CLOUDINARY STORAGE CONFIG
// =========================
const storage = new CloudinaryStorage({
  cloudinary,

  params: async (req, file) => {
    // =========================
    // PDF FILE HANDLING
    // =========================
    if (file.mimetype === "application/pdf") {
      return {
        folder: "flipbook/pdfs",
        resource_type: "raw", // IMPORTANT for PDFs
        format: "pdf",
        public_id: `${Date.now()}-${file.originalname.replace(/\s+/g, "-")}`,
      };
    }

    // =========================
    // IMAGE FILE HANDLING
    // =========================
    return {
      folder: "flipbook/images",
      resource_type: "image",
      public_id: `${Date.now()}-${file.originalname.replace(/\s+/g, "-")}`,
    };
  },
});

// =========================
// MULTER EXPORT
// =========================
const upload = multer({
  storage,

  limits: {
    fileSize: 50 * 1024 * 1024, // 50MB limit (safe for PDFs)
  },

  fileFilter: (req, file, cb) => {
    // Allow only PDF + Images
    if (
      file.mimetype === "application/pdf" ||
      file.mimetype.startsWith("image/")
    ) {
      cb(null, true);
    } else {
      cb(new Error("Only PDF and image files are allowed!"), false);
    }
  },
});

export default upload;