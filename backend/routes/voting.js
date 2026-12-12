
import express from "express";
import { randomUUID } from "node:crypto";
import { mkdir, unlink, writeFile } from "node:fs/promises";
import mongoose from "mongoose";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Vote from "../models/vote.js";
import Candidate from "../models/candidate.js";
import auth from "../middleware/auth.js";
import adminOnly from "../middleware/adminOnly.js";
import candidateImages from "../middleware/candidateImages.js";
import ElectionResult from "../models/electionResult.js";
import electionResultUpload from "../middleware/electionResultUpload.js";

const router = express.Router();
const candidateImageDirectory = fileURLToPath(
  new URL("../uploads/candidates/", import.meta.url)
);
const electionResultDirectory = fileURLToPath(
  new URL("../uploads/results/", import.meta.url)
);

const serializeCandidate = (candidate, votes = 0) => ({
  id: candidate._id.toString(),
  name: candidate.name,
  party: candidate.party,
  constituency: candidate.constituency,
  manifesto: candidate.manifesto,
  photoUrl: candidate.photoUrl,
  symbolUrl: candidate.symbolUrl,
  isDemo: candidate.isDemo,
  votes
});

const getImageType = (buffer) => {
  if (
    buffer.length >= 8 &&
    buffer.subarray(0, 8).equals(Buffer.from([137, 80, 78, 71, 13, 10, 26, 10]))
  ) {
    return { mimeType: "image/png", extension: "png" };
  }

  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return { mimeType: "image/jpeg", extension: "jpg" };
  }

  if (
    buffer.length >= 12 &&
    buffer.toString("ascii", 0, 4) === "RIFF" &&
    buffer.toString("ascii", 8, 12) === "WEBP"
  ) {
    return { mimeType: "image/webp", extension: "webp" };
  }

  return null;
};

const saveCandidateImage = async (file, createdFiles) => {
  const imageType = getImageType(file.buffer);
  if (!imageType || imageType.mimeType !== file.mimetype) {
    const error = new Error("The uploaded file is not a valid JPG, PNG, or WebP image.");
    error.statusCode = 400;
    throw error;
  }

  await mkdir(candidateImageDirectory, { recursive: true });

  const filename = `${randomUUID()}.${imageType.extension}`;
  const filepath = path.join(candidateImageDirectory, filename);
  createdFiles.push(filepath);
  await writeFile(filepath, file.buffer, { flag: "wx" });

  return `/uploads/candidates/${filename}`;
};

const removeCreatedFiles = async (filepaths) => {
  for (const filepath of filepaths) {
    try {
      await unlink(filepath);
    } catch (error) {
      if (error.code !== "ENOENT") {
        console.error("Candidate image cleanup error:", error);
      }
    }
  }
};

const saveElectionResultFile = async (file) => {
  const isPdf = file.buffer.subarray(0, 5).toString("ascii") === "%PDF-";
  const imageType = getImageType(file.buffer);

  if (
    (file.mimetype !== "application/pdf" || !isPdf) &&
    (!imageType || imageType.mimeType !== file.mimetype)
  ) {
    const error = new Error("The uploaded result file is not a valid PDF, JPG, or PNG.");
    error.statusCode = 400;
    throw error;
  }

  await mkdir(electionResultDirectory, { recursive: true });

  const extension =
    file.mimetype === "application/pdf"
      ? "pdf"
      : imageType.extension;
  const filename = `${randomUUID()}.${extension}`;
  const filepath = path.join(electionResultDirectory, filename);
  await writeFile(filepath, file.buffer, { flag: "wx" });

  return {
    filename,
    filepath,
    fileUrl: `/result-files/${filename}`,
  };
};

// List candidates for authenticated voters.
router.get("/candidates", auth, async (req, res) => {
  try {
    const [candidates, voteCounts] = await Promise.all([
      Candidate.find().sort({ createdAt: 1 }),
      Vote.aggregate([
        {
          $group: {
            _id: "$candidate",
            votes: { $sum: 1 },
          },
        },
      ]),
    ]);

    const votesByCandidate = new Map(
      voteCounts.map((result) => [result._id, result.votes])
    );

    res.json(
      candidates.map((candidate) =>
        serializeCandidate(
          candidate,
          votesByCandidate.get(candidate._id.toString()) || 0
        )
      )
    );
  } catch (error) {
    console.error("Candidate list error:", error);
    res.status(500).json({ message: "Unable to load candidates." });
  }
});

// Add a candidate. Public registration cannot grant the admin role.
router.post("/candidates", auth, adminOnly, candidateImages, async (req, res) => {
  const createdFiles = [];

  try {
    const { name, party, constituency, manifesto = "" } = req.body;
    const photo = req.files?.photo?.[0];
    const symbol = req.files?.symbol?.[0];

    if (
      typeof name !== "string" ||
      typeof party !== "string" ||
      typeof constituency !== "string" ||
      typeof manifesto !== "string" ||
      !name.trim() ||
      !party.trim() ||
      !constituency.trim() ||
      name.trim().length > 120 ||
      party.trim().length > 120 ||
      constituency.trim().length > 120 ||
      manifesto.trim().length > 2000 ||
      !photo ||
      !symbol
    ) {
      return res.status(400).json({
        message: "Provide valid candidate details, a candidate photo, and a symbol image.",
      });
    }

    const photoType = getImageType(photo.buffer);
    const symbolType = getImageType(symbol.buffer);
    if (
      !photoType ||
      photoType.mimeType !== photo.mimetype ||
      !symbolType ||
      symbolType.mimeType !== symbol.mimetype
    ) {
      return res.status(400).json({
        message: "Upload valid JPG, PNG, or WebP images for the candidate and symbol.",
      });
    }

    const photoUrl = await saveCandidateImage(photo, createdFiles);
    const symbolUrl = await saveCandidateImage(symbol, createdFiles);

    const candidate = await Candidate.create({
      name: name.trim(),
      party: party.trim(),
      constituency: constituency.trim(),
      manifesto: manifesto.trim(),
      photoUrl,
      symbolUrl
    });

    res.status(201).json({ candidate: serializeCandidate(candidate) });
  } catch (error) {
    await removeCreatedFiles(createdFiles);
    console.error("Candidate creation error:", error);
    res.status(error.statusCode || 500).json({
      message: error.statusCode ? error.message : "Unable to add candidate."
    });
  }
});

// CAST VOTE
router.post("/vote", auth, async (req, res) => {
  try {
    const { candidateId } = req.body;

    if (
      typeof candidateId !== "string" ||
      !mongoose.isValidObjectId(candidateId)
    ) {
      return res.status(400).json({
        message: "Invalid candidate"
      });
    }

    const candidate = await Candidate.findById(candidateId);

    if (!candidate) {
      return res.status(400).json({
        message: "Invalid candidate"
      });
    }

    if (!candidate.isDemo) {
      return res.status(400).json({
        message: "Only demo candidates can be selected for testing."
      });
    }

    await Vote.create({
      voter: req.user.id,
      candidate: candidateId
    });

    const totalVotes = await Vote.countDocuments({ candidate: candidateId });

    res.status(201).json({
      message: "Vote submitted successfully",
      totalVotes
    });

  } catch (error) {
    if (error.code === 11000) {
      return res.status(400).json({
        message: "You have already voted"
      });
    }

    res.status(500).json({
      message: error.message
    });
  }
});

// CHECK MY VOTE
router.get("/my-vote", auth, async (req, res) => {
  try {
    const vote = await Vote.findOne({
      voter: req.user.id
    });

    res.json({
      hasVoted: !!vote,
      vote
    });

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// Publish an uploaded election result.
router.post(
  "/published-results",
  auth,
  adminOnly,
  electionResultUpload,
  async (req, res) => {
    let savedFilepath = null;

    try {
      const title = typeof req.body.title === "string" ? req.body.title.trim() : "";
      const file = req.file;

      if (!title || title.length > 120) {
        return res.status(400).json({
          message: "Provide a valid result title.",
        });
      }

      if (!file) {
        return res.status(400).json({
          message: "Upload a PDF, JPG, or PNG result document.",
        });
      }

      const savedFile = await saveElectionResultFile(file);
      savedFilepath = savedFile.filepath;

      const result = await ElectionResult.create({
        title,
        fileName: file.originalname,
        fileUrl: savedFile.fileUrl,
        mimeType: file.mimetype,
        uploadedBy: req.user.id,
      });

      res.status(201).json({
        message: "Election result published successfully.",
        result: {
          id: result._id.toString(),
          title: result.title,
          fileName: result.fileName,
          fileUrl: result.fileUrl,
          mimeType: result.mimeType,
          uploadedAt: result.createdAt,
        },
      });
    } catch (error) {
      if (savedFilepath) {
        await unlink(savedFilepath).catch(() => {});
      }

      console.error("Election result upload error:", error);
      res.status(error.statusCode || 500).json({
        message: error.statusCode ? error.message : "Unable to publish the election result.",
      });
    }
  }
);

// List published election result documents for authenticated voters.
router.get("/published-results", auth, async (req, res) => {
  try {
    const results = await ElectionResult.find().sort({ createdAt: -1 });

    res.json(
      results.map((result) => ({
        id: result._id.toString(),
        title: result.title,
        fileName: result.fileName,
        fileUrl: result.fileUrl,
        mimeType: result.mimeType,
        uploadedAt: result.createdAt,
      }))
    );
  } catch (error) {
    console.error("Published result list error:", error);
    res.status(500).json({ message: "Unable to load election results." });
  }
});

// GET RESULTS
router.get("/results", auth, async (req, res) => {
  try {
    const [results, candidates] = await Promise.all([
      Vote.aggregate([
        {
          $group: {
            _id: "$candidate",
            votes: { $sum: 1 }
          }
        }
      ]),
      Candidate.find().sort({ createdAt: 1 })
    ]);

    const finalResults = candidates.map((candidate) => {
      const result = results.find(
        (r) => r._id === candidate._id.toString()
      );

      return {
        ...serializeCandidate(candidate),
        votes: result ? result.votes : 0
      };
    });

    res.json(finalResults);

  } catch (error) {
    res.status(500).json({
      message: error.message
    });
  }
});

// IMPORTANT: DEFAULT EXPORT
export default router;
