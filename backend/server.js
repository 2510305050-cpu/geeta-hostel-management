const express = require("express");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const { generateAllStudents } = require("./studentsSeed");

const app = express();
const PORT = process.env.PORT || 5000;

// Allow Vercel frontend and local testing
const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(",").map((u) => u.trim())
  : "*";

app.use(
  cors({
    origin: allowedOrigins,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
  })
);
app.use(express.json());

// File-based JSON persistence (auto-seeds on Render cold start)
const DATA_DIR = path.join(__dirname, "data");
const DATA_FILE = path.join(DATA_DIR, "store.json");

function getInitialData() {
  return {
    hostels: [
      {
        id: "aryabhatta",
        name: "Aryabhatta Hostel",
        category: "Boys",
        warden: "Mr. Rajesh Sharma",
        phone: "+91 98120 11001",
        totalRooms: 65,
        roomMix: "40 Triple / 25 Double",
        totalBeds: 170,
        occupiedBeds: 146,
        vacantBeds: 24,
        annualFeeINR: 90000,
      },
      {
        id: "vivekanand",
        name: "Vivekanand Hostel",
        category: "Boys",
        warden: "Mr. Vikram Singh",
        phone: "+91 98120 11002",
        totalRooms: 60,
        roomMix: "40 Triple / 20 Double",
        totalBeds: 160,
        occupiedBeds: 132,
        vacantBeds: 28,
        annualFeeINR: 88000,
      },
      {
        id: "tagore",
        name: "Tagore Hostel",
        category: "Boys",
        warden: "Mr. Sandeep Malik",
        phone: "+91 98120 11003",
        totalRooms: 55,
        roomMix: "30 Triple / 25 Double",
        totalBeds: 140,
        occupiedBeds: 116,
        vacantBeds: 24,
        annualFeeINR: 85000,
      },
      {
        id: "kalpana-chawla",
        name: "Kalpana Chawla Hostel",
        category: "Girls",
        warden: "Ms. Sunita Verma",
        phone: "+91 98120 11004",
        totalRooms: 70,
        roomMix: "40 Triple / 30 Double",
        totalBeds: 180,
        occupiedBeds: 155,
        vacantBeds: 25,
        annualFeeINR: 92000,
      },
    ],
    // students: [
    //   {
    //     id: "STU-101",
    //     rollNo: "2501301012",
    //     name: "Rohan Deswal",
    //     gender: "Male",
    //     course: "B.Tech CSE",
    //     hostelId: "aryabhatta",
    //     hostelName: "Aryabhatta Hostel",
    //     roomNo: "A-204",
    //     phone: "9876543210",
    //     feeStatus: "Paid",
    //     allottedOn: "2026-08-12",
    //   },
    //   {
    //     id: "STU-102",
    //     rollNo: "2501301045",
    //     name: "Kunal Verma",
    //     gender: "Male",
    //     course: "BCA",
    //     hostelId: "aryabhatta",
    //     hostelName: "Aryabhatta Hostel",
    //     roomNo: "A-118",
    //     phone: "9812345671",
    //     feeStatus: "Pending",
    //     allottedOn: "2026-08-14",
    //   },
    //   {
    //     id: "STU-103",
    //     rollNo: "2501302019",
    //     name: "Harshvardhan Tiwari",
    //     gender: "Male",
    //     course: "B.Tech AI & ML",
    //     hostelId: "vivekanand",
    //     hostelName: "Vivekanand Hostel",
    //     roomNo: "V-305",
    //     phone: "9891122334",
    //     feeStatus: "Paid",
    //     allottedOn: "2026-08-15",
    //   },
    //   {
    //     id: "STU-104",
    //     rollNo: "2501302088",
    //     name: "Aman Chaudhary",
    //     gender: "Male",
    //     course: "BBA",
    //     hostelId: "vivekanand",
    //     hostelName: "Vivekanand Hostel",
    //     roomNo: "V-112",
    //     phone: "9728811223",
    //     feeStatus: "Paid",
    //     allottedOn: "2026-08-18",
    //   },
    //   {
    //     id: "STU-105",
    //     rollNo: "2501303024",
    //     name: "Prashant Yadav",
    //     gender: "Male",
    //     course: "B.Pharma",
    //     hostelId: "tagore",
    //     hostelName: "Tagore Hostel",
    //     roomNo: "T-209",
    //     phone: "9654321980",
    //     feeStatus: "Pending",
    //     allottedOn: "2026-08-19",
    //   },
    //   {
    //     id: "STU-106",
    //     rollNo: "2501303067",
    //     name: "Nikhil Rana",
    //     gender: "Male",
    //     course: "B.Tech CSE",
    //     hostelId: "tagore",
    //     hostelName: "Tagore Hostel",
    //     roomNo: "T-104",
    //     phone: "9991100223",
    //     feeStatus: "Paid",
    //     allottedOn: "2026-08-20",
    //   },
    //   {
    //     id: "STU-107",
    //     rollNo: "2501304011",
    //     name: "Ananya Sharma",
    //     gender: "Female",
    //     course: "B.Tech CSE",
    //     hostelId: "kalpana-chawla",
    //     hostelName: "Kalpana Chawla Hostel",
    //     roomNo: "KC-214",
    //     phone: "9810998877",
    //     feeStatus: "Paid",
    //     allottedOn: "2026-08-11",
    //   },
    //   {
    //     id: "STU-108",
    //     rollNo: "2501304056",
    //     name: "Priya Chauhan",
    //     gender: "Female",
    //     course: "MBA",
    //     hostelId: "kalpana-chawla",
    //     hostelName: "Kalpana Chawla Hostel",
    //     roomNo: "KC-308",
    //     phone: "9818776655",
    //     feeStatus: "Pending",
    //     allottedOn: "2026-08-16",
    //   },
    // ],
    // complaints: [
    //   {
    //     id: "CMP-201",
    //     studentName: "Rohan Deswal",
    //     hostelId: "aryabhatta",
    //     hostelName: "Aryabhatta Hostel",
    //     roomNo: "A-204",
    //     category: "Wi-Fi",
    //     description: "Weak router signal near the 2nd-floor east wing.",
    //     status: "Open",
    //     createdAt: "2026-12-01",
    //   },
    //   {
    //     id: "CMP-202",
    //     studentName: "Ananya Sharma",
    //     hostelId: "kalpana-chawla",
    //     hostelName: "Kalpana Chawla Hostel",
    //     roomNo: "KC-214",
    //     category: "Electrical",
    //     description: "Study desk tube light flickering.",
    //     status: "In Progress",
    //     createdAt: "2026-12-02",
    //   },
    //   {
    //     id: "CMP-203",
    //     studentName: "Prashant Yadav",
    //     hostelId: "tagore",
    //     hostelName: "Tagore Hostel",
    //     roomNo: "T-209",
    //     category: "Plumbing",
    //     description: "Water cooler tap leaking on ground floor.",
    //     status: "Resolved",
    //     createdAt: "2026-11-30",
    //   },
    // ],

    students: generateAllStudents(),
    gatePasses: [
      {
        id: "GP-301",
        studentName: "Harshvardhan Tiwari",
        rollNo: "2501302019",
        hostelId: "vivekanand",
        hostelName: "Vivekanand Hostel",
        reason: "Weekend home visit (Panipat to Karnal)",
        outDate: "2026-12-05",
        returnDate: "2026-12-07",
        status: "Pending",
      },
      {
        id: "GP-302",
        studentName: "Priya Chauhan",
        rollNo: "2501304056",
        hostelId: "kalpana-chawla",
        hostelName: "Kalpana Chawla Hostel",
        reason: "Family wedding in Sonipat",
        outDate: "2026-12-06",
        returnDate: "2026-12-08",
        status: "Approved",
      },
    ],
    messMenu: [
      {
        day: "Monday",
        breakfast: "Aloo Paratha, Curd, Tea",
        lunch: "Rajma Chawal, Mix Veg, Roti, Salad",
        snacks: "Samosa & Masala Chai",
        dinner: "Dal Tadka, Jeera Aloo, Roti, Kheer",
      },
      {
        day: "Tuesday",
        breakfast: "Poha, Jalebi, Milk/Tea",
        lunch: "Kadhi Pakora, Rice, Bhindi Fry, Roti",
        snacks: "Veg Sandwich & Coffee",
        dinner: "Chana Masala, Pulao, Roti, Gulab Jamun",
      },
      {
        day: "Wednesday",
        breakfast: "Idli Sambar, Coconut Chutney, Tea",
        lunch: "Dal Makhani, Seasonal Veg, Rice, Roti",
        snacks: "Bread Pakora & Tea",
        dinner: "Shahi Paneer, Butter Naan/Roti, Rice",
      },
      {
        day: "Thursday",
        breakfast: "Chole Bhature, Pickle, Tea",
        lunch: "Arhar Dal, Aloo Gobhi, Rice, Roti",
        snacks: "Macaroni & Tea",
        dinner: "Soyabean Curry, Dal Fry, Roti, Custard",
      },
      {
        day: "Friday",
        breakfast: "Stuffed Paneer Paratha, Curd, Tea",
        lunch: "Chole Chawal, Boondi Raita, Roti",
        snacks: "Veg Patties & Coffee",
        dinner: "Mix Dal, Matar Mushroom, Rice, Roti",
      },
      {
        day: "Saturday",
        breakfast: "Pav Bhaji, Tea/Milk",
        lunch: "Khichdi, Aloo Chokha, Papad, Curd",
        snacks: "Bhel Puri & Tea",
        dinner: "Malai Kofta, Dal Tadka, Roti, Halwa",
      },
      {
        day: "Sunday",
        breakfast: "Masala Dosa, Sambar, Coffee",
        lunch: "Special Thali (Paneer, Dal, Pulao, Puri, Raita)",
        snacks: "Veg Chowmein & Tea",
        dinner: "Light Dal, Lauki Sabzi, Roti, Ice Cream",
      },
    ],
  };
}

function loadStore() {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!fs.existsSync(DATA_FILE)) {
    const initial = getInitialData();
    fs.writeFileSync(DATA_FILE, JSON.stringify(initial, null, 2));
    return initial;
  }
  return JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
}

function saveStore(data) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(data, null, 2));
}

function buildSummary(store) {
  const totalRooms = store.hostels.reduce((s, h) => s + h.totalRooms, 0);
  const totalBeds = store.hostels.reduce((s, h) => s + h.totalBeds, 0);
  const occupiedBeds = store.hostels.reduce((s, h) => s + h.occupiedBeds, 0);
  const vacantBeds = totalBeds - occupiedBeds;
  const boysCount = store.hostels
    .filter((h) => h.category === "Boys")
    .reduce((s, h) => s + h.occupiedBeds, 0);
  const girlsCount = store.hostels
    .filter((h) => h.category === "Girls")
    .reduce((s, h) => s + h.occupiedBeds, 0);

  return {
    totalHostels: store.hostels.length,
    totalRooms,
    totalBeds,
    occupiedBeds,
    vacantBeds,
    boysCount,
    girlsCount,
    occupancyRate: Number(((occupiedBeds / totalBeds) * 100).toFixed(1)),
    openComplaints: store.complaints.filter((c) => c.status !== "Resolved").length,
    pendingGatePasses: store.gatePasses.filter((g) => g.status === "Pending").length,
  };
}

// Root public route (opens cleanly when Render URL is checked)
app.get("/", (req, res) => {
  const store = loadStore();
  res.json({
    service: "Geeta University Hostel Management API",
    campus: "Geeta University, Naulatha, Panipat",
    status: "live",
    summary: buildSummary(store),
    endpoints: [
      "GET /api/health",
      "GET /api/dashboard",
      "GET /api/hostels",
      "GET /api/students",
      "POST /api/students",
      "PATCH /api/students/:id/fee",
      "DELETE /api/students/:id",
      "GET /api/complaints",
      "POST /api/complaints",
      "PATCH /api/complaints/:id",
      "GET /api/gatepasses",
      "POST /api/gatepasses",
      "PATCH /api/gatepasses/:id",
      "GET /api/mess",
      "PUT /api/mess/:day",
    ],
  });
});

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.get("/api/dashboard", (req, res) => {
  const store = loadStore();
  res.json({
    summary: buildSummary(store),
    hostels: store.hostels,
  });
});

app.get("/api/hostels", (req, res) => {
  const store = loadStore();
  res.json(store.hostels);
});

// --- STUDENTS ---
app.get("/api/students", (req, res) => {
  const store = loadStore();
  const { hostel, search } = req.query;
  let list = store.students;

  if (hostel && hostel !== "all") {
    list = list.filter((s) => s.hostelId === hostel);
  }
  if (search) {
    const q = search.toLowerCase();
    list = list.filter(
      (s) =>
        s.name.toLowerCase().includes(q) ||
        s.rollNo.toLowerCase().includes(q) ||
        s.roomNo.toLowerCase().includes(q)
    );
  }
  res.json(list);
});

app.post("/api/students", (req, res) => {
  const store = loadStore();
  const { rollNo, name, gender, course, hostelId, roomNo, phone, feeStatus } = req.body;

  if (!rollNo || !name || !gender || !hostelId || !roomNo) {
    return res.status(400).json({ error: "Roll No, Name, Gender, Hostel, and Room No are required." });
  }

  const hostel = store.hostels.find((h) => h.id === hostelId);
  if (!hostel) {
    return res.status(404).json({ error: "Selected hostel not found." });
  }

  if (hostel.category === "Boys" && gender !== "Male") {
    return res.status(400).json({ error: `${hostel.name} is a Boys hostel. Select Kalpana Chawla Hostel for female students.` });
  }
  if (hostel.category === "Girls" && gender !== "Female") {
    return res.status(400).json({ error: `${hostel.name} is a Girls hostel. Select Aryabhatta, Vivekanand, or Tagore for male students.` });
  }
  if (hostel.vacantBeds <= 0) {
    return res.status(400).json({ error: `${hostel.name} is currently at full capacity.` });
  }

  const newStudent = {
    id: `STU-${Date.now().toString().slice(-4)}`,
    rollNo: rollNo.trim(),
    name: name.trim(),
    gender,
    course: (course || "B.Tech CSE").trim(),
    hostelId: hostel.id,
    hostelName: hostel.name,
    roomNo: roomNo.trim().toUpperCase(),
    phone: (phone || "N/A").trim(),
    feeStatus: feeStatus === "Paid" ? "Paid" : "Pending",
    allottedOn: new Date().toISOString().split("T")[0],
  };

  store.students.unshift(newStudent);
  hostel.occupiedBeds += 1;
  hostel.vacantBeds = hostel.totalBeds - hostel.occupiedBeds;
  saveStore(store);

  res.status(201).json({ student: newStudent, summary: buildSummary(store) });
});

app.patch("/api/students/:id/fee", (req, res) => {
  const store = loadStore();
  const student = store.students.find((s) => s.id === req.params.id);
  if (!student) return res.status(404).json({ error: "Student not found." });

  student.feeStatus = student.feeStatus === "Paid" ? "Pending" : "Paid";
  saveStore(store);
  res.json(student);
});

app.delete("/api/students/:id", (req, res) => {
  const store = loadStore();
  const index = store.students.findIndex((s) => s.id === req.params.id);
  if (index === -1) return res.status(404).json({ error: "Student not found." });

  const [removed] = store.students.splice(index, 1);
  const hostel = store.hostels.find((h) => h.id === removed.hostelId);
  if (hostel && hostel.occupiedBeds > 0) {
    hostel.occupiedBeds -= 1;
    hostel.vacantBeds = hostel.totalBeds - hostel.occupiedBeds;
  }
  saveStore(store);

  res.json({ deleted: removed.id, summary: buildSummary(store) });
});

// --- COMPLAINTS ---
app.get("/api/complaints", (req, res) => {
  const store = loadStore();
  res.json(store.complaints);
});

app.post("/api/complaints", (req, res) => {
  const store = loadStore();
  const { studentName, hostelId, roomNo, category, description } = req.body;
  if (!studentName || !hostelId || !roomNo || !description) {
    return res.status(400).json({ error: "All complaint fields are required." });
  }
  const hostel = store.hostels.find((h) => h.id === hostelId);
  if (!hostel) return res.status(404).json({ error: "Hostel not found." });

  const complaint = {
    id: `CMP-${Date.now().toString().slice(-4)}`,
    studentName: studentName.trim(),
    hostelId: hostel.id,
    hostelName: hostel.name,
    roomNo: roomNo.trim().toUpperCase(),
    category: category || "Maintenance",
    description: description.trim(),
    status: "Open",
    createdAt: new Date().toISOString().split("T")[0],
  };

  store.complaints.unshift(complaint);
  saveStore(store);
  res.status(201).json(complaint);
});

app.patch("/api/complaints/:id", (req, res) => {
  const store = loadStore();
  const complaint = store.complaints.find((c) => c.id === req.params.id);
  if (!complaint) return res.status(404).json({ error: "Complaint not found." });

  const valid = ["Open", "In Progress", "Resolved"];
  if (!valid.includes(req.body.status)) {
    return res.status(400).json({ error: "Invalid status value." });
  }
  complaint.status = req.body.status;
  saveStore(store);
  res.json(complaint);
});

// --- GATE PASSES ---
app.get("/api/gatepasses", (req, res) => {
  const store = loadStore();
  res.json(store.gatePasses);
});

app.post("/api/gatepasses", (req, res) => {
  const store = loadStore();
  const { studentName, rollNo, hostelId, reason, outDate, returnDate } = req.body;
  if (!studentName || !rollNo || !hostelId || !reason || !outDate || !returnDate) {
    return res.status(400).json({ error: "All gate pass fields are required." });
  }
  const hostel = store.hostels.find((h) => h.id === hostelId);
  if (!hostel) return res.status(404).json({ error: "Hostel not found." });

  const pass = {
    id: `GP-${Date.now().toString().slice(-4)}`,
    studentName: studentName.trim(),
    rollNo: rollNo.trim(),
    hostelId: hostel.id,
    hostelName: hostel.name,
    reason: reason.trim(),
    outDate,
    returnDate,
    status: "Pending",
  };

  store.gatePasses.unshift(pass);
  saveStore(store);
  res.status(201).json(pass);
});

app.patch("/api/gatepasses/:id", (req, res) => {
  const store = loadStore();
  const pass = store.gatePasses.find((g) => g.id === req.params.id);
  if (!pass) return res.status(404).json({ error: "Gate pass not found." });

  const valid = ["Pending", "Approved", "Rejected"];
  if (!valid.includes(req.body.status)) {
    return res.status(400).json({ error: "Invalid status value." });
  }
  pass.status = req.body.status;
  saveStore(store);
  res.json(pass);
});

// --- MESS MENU ---
app.get("/api/mess", (req, res) => {
  const store = loadStore();
  res.json(store.messMenu);
});

app.put("/api/mess/:day", (req, res) => {
  const store = loadStore();
  const entry = store.messMenu.find(
    (m) => m.day.toLowerCase() === req.params.day.toLowerCase()
  );
  if (!entry) return res.status(404).json({ error: "Day not found." });

  const { breakfast, lunch, snacks, dinner } = req.body;
  if (breakfast) entry.breakfast = breakfast.trim();
  if (lunch) entry.lunch = lunch.trim();
  if (snacks) entry.snacks = snacks.trim();
  if (dinner) entry.dinner = dinner.trim();

  saveStore(store);
  res.json(entry);
});

app.listen(PORT, () => {
  console.log(`Geeta University Hostel API running on port ${PORT}`);
});