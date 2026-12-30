
import multer from "multer";

// ======================================
// PDF UPLOAD CONFIGURATION
// ======================================

const storage = multer.memoryStorage();

// ======================================
// PDF FILE VALIDATION
// ======================================

function fileFilter(req, file, cb) {
  if (
    file.mimetype === "application/pdf" &&
    file.originalname.toLowerCase().endsWith(".pdf")
  ) {
    cb(null, true);
  } else {
    cb(new Error("Only PDF files are allowed."));
  }
}

// ======================================
// MULTER CONFIGURATION
// ======================================

const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: 10 * 1024 * 1024
  }
});

export default upload;
