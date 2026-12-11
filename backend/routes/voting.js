
import express from "express";
import Vote from "../models/vote.js";
import auth from "../middleware/auth.js";

const router = express.Router();

// Candidate list
const candidates = [
  { id: "1", name: "Candidate A" },
  { id: "2", name: "Candidate B" },
  { id: "3", name: "Candidate C" }
];

// GET candidate
router.get("/candidates", auth, (req, res) => {
  res.json(candidates);
});

// CAST VOTE
router.post("/vote", auth, async (req, res) => {
  try {
    const { candidateId } = req.body;

    const candidate = candidates.find(
      (c) => c.id === candidateId
    );

    if (!candidate) {
      return res.status(400).json({
        message: "Invalid candidate"
      });
    }

    await Vote.create({
      voter: req.user.id,
      candidate: candidateId
    });

    res.status(201).json({
      message: "Vote submitted successfully"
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

// GET RESULTS
router.get("/results", async (req, res) => {
  try {
    const results = await Vote.aggregate([
      {
        $group: {
          _id: "$candidate",
          votes: { $sum: 1 }
        }
      }
    ]);

    const finalResults = candidates.map((candidate) => {
      const result = results.find(
        (r) => r._id === candidate.id
      );

      return {
        ...candidate,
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
