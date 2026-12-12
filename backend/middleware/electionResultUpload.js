import multer from "multer";

const allowedMimeTypes = new Set([
  "application/pdf",
  "image/jpeg",
  "image/png",
]);

const upload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 10 * 1024 * 1024,
    files: 1,
    fields: 2,
    parts: 3,
  },
  fileFilter(req, file, callback) {
    if (!allowedMimeTypes.has(file.mimetype)) {
      return callback(new Error("Upload a PDF, JPG, or PNG result document."));
    }
    callback(null, true);
  },
}).single("resultFile");

const electionResultUpload = (req, res, next) => {
  upload(req, res, (error) => {
    if (!error) {
      return next();
    }

    if (error instanceof multer.MulterError && error.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        message: "The result file must be 10 MB or smaller.",
      });
    }

    return res.status(400).json({
      message: error.message || "Unable to process the result file.",
    });
  });
};

export default electionResultUpload;
