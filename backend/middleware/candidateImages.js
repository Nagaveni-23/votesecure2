import multer from "multer";

const allowedMimeTypes = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

const uploadCandidateImages = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 3 * 1024 * 1024,
    files: 2,
    fields: 4,
    parts: 6,
  },
  fileFilter(req, file, callback) {
    if (!allowedMimeTypes.has(file.mimetype)) {
      return callback(new Error("Use a JPG, PNG, or WebP image."));
    }

    callback(null, true);
  },
}).fields([
  { name: "photo", maxCount: 1 },
  { name: "symbol", maxCount: 1 },
]);

const candidateImages = (req, res, next) => {
  uploadCandidateImages(req, res, (error) => {
    if (!error) {
      return next();
    }

    if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        message: "Each image must be 3 MB or smaller.",
      });
    }

    return res.status(400).json({
      message: error.message || "Unable to process candidate images.",
    });
  });
};

export default candidateImages;
