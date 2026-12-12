import mongoose from "mongoose";

const candidateSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    party: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    constituency: {
      type: String,
      required: true,
      trim: true,
      maxlength: 120,
    },
    manifesto: {
      type: String,
      trim: true,
      maxlength: 2000,
      default: "",
    },
    photoUrl: {
      type: String,
      required: true,
    },
    symbolUrl: {
      type: String,
      required: true,
    },
    isDemo: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

const Candidate = mongoose.model("Candidate", candidateSchema);

export default Candidate;
