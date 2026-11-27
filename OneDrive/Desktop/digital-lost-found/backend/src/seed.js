import path from "path";
import { fileURLToPath } from "url";
import dotenv from "dotenv";
import { connectDb } from "./config/db.js";
import { Claim } from "./models/Claim.js";
import { Report } from "./models/Report.js";
import { User } from "./models/User.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, "../.env") });

async function seed() {
  if (process.env.NODE_ENV === "production") {
    console.error("Refusing to seed in production.");
    process.exit(1);
  }

  await connectDb(process.env.MONGO_URI || "mongodb://127.0.0.1:27017/digital-lost-found");

  await Promise.all([User.deleteMany({}), Report.deleteMany({}), Claim.deleteMany({})]);

  const password = "CampusDemo123";

  const [ananya, rohit, meera, aarav, kabir, security] = await User.create([
    {
      name: "Ananya Sharma",
      email: "ananya.sharma@campus.edu",
      password,
      studentId: "CS2021-104",
      role: "student",
    },
    {
      name: "Rohit Verma",
      email: "rohit.verma@campus.edu",
      password,
      studentId: "ME2022-218",
      role: "student",
    },
    {
      name: "Meera Iyer",
      email: "meera.iyer@campus.edu",
      password,
      studentId: "EE2020-077",
      role: "student",
    },
    {
      name: "Aarav Patel",
      email: "aarav.patel@campus.edu",
      password,
      studentId: "CS2023-055",
      role: "student",
    },
    {
      name: "Kabir Singh",
      email: "kabir.singh@campus.edu",
      password,
      studentId: "BT2021-301",
      role: "student",
    },
    {
      name: "Priya Nair",
      email: "security@campus.edu",
      password,
      studentId: "SEC-001",
      role: "campus_security",
    },
  ]);

  const lostWallet = await Report.create({
    type: "lost",
    itemName: "Brown leather wallet",
    category: "Wallet",
    description:
      "Medium brown wallet with a college ID, two debit cards, and a small polaroid in the inner sleeve.",
    date: new Date("2026-03-12"),
    location: "Central Library",
    reporter: ananya._id,
    contactPreference: "in-app",
    status: "open",
    privateNotes: "Please verify the polaroid before handing over.",
  });

  const foundWallet = await Report.create({
    type: "found",
    itemName: "Leather wallet found near reading desks",
    category: "Wallet",
    description: "Brown leather wallet turned in after finding it under a library chair.",
    date: new Date("2026-03-12"),
    location: "Central Library",
    reporter: aarav._id,
    contactPreference: "in-app",
    status: "open",
  });

  const lostEarbuds = await Report.create({
    type: "lost",
    itemName: "Wireless earbuds in a white case",
    category: "Earbuds",
    description: "White wireless earbuds, left near the basketball-ground bench after practice.",
    date: new Date("2026-03-18"),
    location: "Basketball-ground bench",
    reporter: rohit._id,
    contactPreference: "campus-security",
    status: "open",
  });

  const foundEarbuds = await Report.create({
    type: "found",
    itemName: "White wireless earbuds",
    category: "Earbuds",
    description: "Earbuds in a white charging case, handed to campus security from the basketball court bench.",
    date: new Date("2026-03-18"),
    location: "Campus Security Desk",
    reporter: security._id,
    contactPreference: "campus-security",
    status: "open",
  });

  const lostCharger = await Report.create({
    type: "lost",
    itemName: "Dell laptop charger",
    category: "Charger",
    description: "65W Dell charger with a small blue tape mark on the brick.",
    date: new Date("2026-03-20"),
    location: "Lecture Hall A",
    reporter: meera._id,
    contactPreference: "email-after-approval",
    status: "open",
  });

  const foundCharger = await Report.create({
    type: "found",
    itemName: "Laptop charger with blue tape",
    category: "Charger",
    description: "Found on the second-row desk in Lecture Hall A after the morning class.",
    date: new Date("2026-03-20"),
    location: "Lecture Hall A",
    reporter: kabir._id,
    contactPreference: "in-app",
    status: "open",
  });

  await Report.create({
    type: "lost",
    itemName: "Blue umbrella",
    category: "Other",
    description: "Navy compact umbrella left near cafeteria racks.",
    date: new Date("2026-03-08"),
    location: "Cafeteria",
    reporter: kabir._id,
    contactPreference: "in-app",
    status: "open",
  });

  console.log("Seeded development data (password for all demo users: CampusDemo123)");
  console.log({
    ananya: ananya.email,
    rohit: rohit.email,
    meera: meera.email,
    aarav: aarav.email,
    kabir: kabir.email,
    security: security.email,
    reports: {
      lostWallet: lostWallet._id.toString(),
      foundWallet: foundWallet._id.toString(),
      lostEarbuds: lostEarbuds._id.toString(),
      foundEarbuds: foundEarbuds._id.toString(),
      lostCharger: lostCharger._id.toString(),
      foundCharger: foundCharger._id.toString(),
    },
  });

  await import("mongoose").then((m) => m.default.disconnect());
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
