import mongoose from "mongoose";
import dotenv from "dotenv";

import NGO from "./models/ngoModel.js";
import NGOUser from "./models/ngoUserModel.js";
import NGORequest from "./models/ngoRequestModel.js";
import VolunteerAssignment from "./models/volunteerAssignmentModel.js";


dotenv.config();

const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/disaster_manager";

async function seed() {
  try {
    console.log("🌱 Connecting to MongoDB...");
    await mongoose.connect(MONGO_URI);

    console.log("🧹 Clearing existing data...");

    await NGORequest.deleteMany({});
    await VolunteerAssignment.deleteMany({});

    // -----------------------
    // 1️⃣ CREATE NGO
    // -----------------------
    console.log("➡️ Seeding NGO...");
    const ngo = await NGO.create({
      name: "Helping Hands Trust2",
      description: "Disaster response and humanitarian support NGO.",
      contactInfo: {
        email: "contact2@helpinghands.org",
        phone: "9876543210",
        address: "Pune, Maharashtra",
        website: "https://helpinghands.org"
      },
      coverageArea: {
        type: "Polygon",
        coordinates: [
          [
            [73.85, 18.52],
            [73.90, 18.52],
            [73.90, 18.60],
            [73.85, 18.60],
            [73.85, 18.52]
          ]
        ]
      },
      headquarters: {
        lat: 18.5204,
        lng: 73.8567,
        address: "MG Road, Pune"
      },
      specializations: ["medical",  "logistics"],
      inventory: [
        {
          itemType: "medical-kit",
          name: "First Aid Kit",
          quantity: 50,
          available: 45,
          description: "Basic medical first aid kits",
          condition: "good",
          cost: 800,
          supplier: "MedSupply Pvt Ltd"
        },
        {
          itemType: "vehicle",
          name: "Rescue Jeep",
          quantity: 2,
          available: 2,
          condition: "excellent"
        }
      ],
      activeProjects: ["Flood Relief Mission", "Winter Blanket Drive"],
      trustScore: 85,
      verification: {
        isVerified: true,
        verifiedBy: "Government Disaster Management Agency",
        verificationDate: new Date(),
        documents: ["https://docs.org/verify/1234.pdf"]
      }
    });

    // -----------------------
    // 2️⃣ CREATE USERS
    // -----------------------
    console.log("➡️ Seeding NGO Users...");

    const adminUser = await NGOUser.create({
      name: "Rohit Sharma",
      email: "admin2@ngo.org",
      phone: "9991112222",
      password: "hashedpassword123",
      role: "org-admin",
      orgId: ngo._id,
      skills: ["management", "coordination"],
      certifications: ["Disaster Management Certificate"]
    });

    const volunteerUser = await NGOUser.create({
      name: "Anjali Verma",
      email: "anjali2@ngo.org",
      phone: "8885554444",
      password: "hashedpassword123",
      role: "field-lead",
      orgId: ngo._id,
      skills: ["first-aid", "search"],
      certifications: ["Red Cross First Aid"],
      currentStatus: "available",
      lastLocation: {
        lat: 18.52,
        lng: 73.86
      }
    });

    // -----------------------
    // 3️⃣ CREATE REQUEST
    // -----------------------
    console.log("➡️ Seeding Requests...");

    const request = await NGORequest.create({
      sourceType: "web",
      reporter: {
        name: "Raj Kumar",
        phone: "7778889999",
        email: "raj@example.com",
        isRegistered: false
      },
      type: "rescue",
      subType: "building-collapse",
      priority: "high",
      urgency: "urgent",
      location: {
        lat: 18.53,
        lng: 73.87,
        address: "Wakad Road, Pune",
        landmark: "Near Phoenix Mall",
        accessInstructions: "Road blocked, use back gate"
      },
      description: "People trapped inside collapsed building.",
      affectedCount: 4,
      witnessCount: 2,
      specialNeeds: ["elderly"],
      tags: ["collapse", "urgent"],
      categories: ["natural-disaster"],
      riskLevel: "high",
      assignment: {
        assignedOrg: ngo._id,
        assignedVolunteers: [volunteerUser._id],
        assignedBy: adminUser._id,
        assignedAt: new Date(),
        requiredEquipment: ["stretchers", "first aid"],
        estimatedDuration: 120
      }
    });

    // -----------------------
    // 4️⃣ CREATE VOLUNTEER ASSIGNMENT
    // -----------------------
    console.log("➡️ Seeding Volunteer Assignments...");

    await VolunteerAssignment.create({
      requestId: request._id,
      volunteerId: volunteerUser._id,
      orgId: ngo._id,
      assignedBy: adminUser._id,
      role: "lead",
      status: "assigned",
      priority: "high",
      requiredSkills: ["search", "first-aid"],
      instructions: "Reach the site ASAP. Coordinate with rescue team.",
      expectedArrival: new Date(Date.now() + 10 * 60000) // +10 minutes
    });

    console.log("✅ SEEDING COMPLETE!");
    process.exit(0);

  } catch (err) {
    console.error("❌ Seed Error:", err);
    process.exit(1);
  }
}

seed();
