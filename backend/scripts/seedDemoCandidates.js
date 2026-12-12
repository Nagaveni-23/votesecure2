import dotenv from "dotenv";
import mongoose from "mongoose";
import Candidate from "../models/candidate.js";
import Vote from "../models/vote.js";

dotenv.config();

const demoCandidates = [
  {
    name: "Demo Candidate A",
    party: "Sample Civic Group",
    constituency: "Demo Constituency",
    manifesto: "Sample profile for interface testing only. Not real election information.",
    photoUrl: "/demo-assets/candidate-a.svg",
    symbolUrl: "/demo-assets/symbol-star.svg",
    isDemo: true,
  },
  {
    name: "Demo Candidate A",
    party: "Sample Civic Group",
    constituency: "Demo Constituency",
    manifesto: "Duplicate sample profile for interface testing. This record has its own candidate ID and vote total.",
    photoUrl: "/demo-assets/candidate-a.svg",
    symbolUrl: "/demo-assets/symbol-star.svg",
    isDemo: true,
  },
  {
    name: "Demo Candidate B",
    party: "Sample Community Group",
    constituency: "Demo Constituency",
    manifesto: "Sample profile for interface testing only. Not real election information.",
    photoUrl: "/demo-assets/candidate-b.svg",
    symbolUrl: "/demo-assets/symbol-leaf.svg",
    isDemo: true,
  },
  {
    name: "Demo Candidate B",
    party: "Sample Community Group",
    constituency: "Demo Constituency",
    manifesto: "Duplicate sample profile for interface testing. This record has its own candidate ID and vote total.",
    photoUrl: "/demo-assets/candidate-b.svg",
    symbolUrl: "/demo-assets/symbol-leaf.svg",
    isDemo: true,
  },
  {
    name: "Demo Candidate C",
    party: "Sample Progress Group",
    constituency: "Demo Constituency",
    manifesto: "Sample profile for interface testing only. Not real election information.",
    photoUrl: "/demo-assets/candidate-c.svg",
    symbolUrl: "/demo-assets/symbol-sun.svg",
    isDemo: true,
  },
  {
    name: "Demo Candidate C",
    party: "Sample Progress Group",
    constituency: "Demo Constituency",
    manifesto: "Duplicate sample profile for interface testing. This record has its own candidate ID and vote total.",
    photoUrl: "/demo-assets/candidate-c.svg",
    symbolUrl: "/demo-assets/symbol-sun.svg",
    isDemo: true,
  },
];

const seedDemoCandidates = async () => {
  if (process.env.NODE_ENV === "production") {
    throw new Error("Demo candidates cannot be seeded in production.");
  }

  if (process.env.SEED_DEMO_CANDIDATES !== "true") {
    throw new Error("Set SEED_DEMO_CANDIDATES=true to explicitly enable demo seeding.");
  }

  if (!process.env.MONGO_URI) {
    throw new Error("MONGO_URI must be configured before seeding demo candidates.");
  }

  await mongoose.connect(process.env.MONGO_URI);

  const voteCount = await Vote.countDocuments();
  if (voteCount > 0) {
    console.log("Existing votes remain unchanged. Demo profile records will be added or matched separately.");
  }

  let addedCount = 0;

  for (const candidate of demoCandidates) {
    const result = await Candidate.updateOne(
      {
        name: candidate.name,
        party: candidate.party,
        constituency: candidate.constituency,
        photoUrl: candidate.photoUrl,
        manifesto: candidate.manifesto,
        isDemo: true,
      },
      { $setOnInsert: candidate },
      { upsert: true }
    );

    if (result.upsertedCount === 1) {
      addedCount += 1;
    }
  }

  console.log(
    `Demo seed complete: ${addedCount} new profile record(s) added; duplicate pairs are separate voteable candidates.`
  );
};

seedDemoCandidates()
  .catch((error) => {
    console.error("Demo candidate seed failed:", error.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    if (mongoose.connection.readyState !== 0) {
      await mongoose.disconnect();
    }
  });
