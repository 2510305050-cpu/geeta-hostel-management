// REPLACE THIS WITH YOUR LIVE RENDER URL (no trailing slash)
const API_BASE_URL = "https://geeta-hostel-management.onrender.com";
let occupancyChartInstance = null;
let genderChartInstance = null;

function showToast(message, isError = false) {
  const toast = document.getElementById("toast");
  toast.textContent = message;
  toast.className = `fixed bottom-5 right-5 z-50 px-4 py-3 rounded-lg shadow-lg text-sm font-medium text-white ${
    isError ? "bg-rose-600" : "bg-emerald-600"
  }`;
  toast.classList.remove("hidden");
  setTimeout(() => toast.classList.add("hidden"), 3200);
}

async function apiFetch(endpoint, options = {}) {
  const res = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || "API request failed");
  }
  return data;
}

// --- TAB SWITCHING ---
document.querySelectorAll(".tab-btn").forEach((btn) => {
  btn.addEventListener("click", () => {
    document.querySelectorAll(".tab-btn").forEach((b) => b.classList.remove("active"));
    document.querySelectorAll(".tab-panel").forEach((p) => p.classList.add("hidden"));
    btn.classList.add("active");
    document.getElementById(`tab-${btn.dataset.tab}`).classList.remove("hidden");
  });
});

// --- HEALTH CHECK ---
async function checkBackendHealth() {
  const badge = document.getElementById("api-status");
  try {
    await apiFetch("/api/health");
    badge.textContent = "Render API: Live";
    badge.className =
      "text-xs font-medium px-3 py-1.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40";
  } catch (err) {
    badge.textContent = "Backend Unreachable (Check API_BASE_URL)";
    badge.className =
      "text-xs font-medium px-3 py-1.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/40";
  }
}

// --- DASHBOARD ---
async function loadDashboard() {
  const { summary, hostels } = await apiFetch("/api/dashboard");

  document.getElementById("kpi-cards").innerHTML = `
    <div class="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
      <p class="text-xs text-slate-500">Total Hostellers</p>
      <p class="text-2xl font-bold text-slate-900 mt-1">${summary.occupiedBeds}</p>
      <p class="text-xs text-emerald-600 mt-1">${summary.occupancyRate}% of ${summary.totalBeds} beds</p>
    </div>
    <div class="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
      <p class="text-xs text-slate-500">Vacant Beds</p>
      <p class="text-2xl font-bold text-emerald-600 mt-1">${summary.vacantBeds}</p>
      <p class="text-xs text-slate-500 mt-1">Across ${summary.totalRooms} rooms</p>
    </div>
    <div class="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
      <p class="text-xs text-slate-500">Boys / Girls Split</p>
      <p class="text-2xl font-bold text-slate-900 mt-1">${summary.boysCount} / ${summary.girlsCount}</p>
      <p class="text-xs text-slate-500 mt-1">3 Boys • 1 Girls Hostel</p>
    </div>
    <div class="bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
      <p class="text-xs text-slate-500">Open Tickets</p>
      <p class="text-2xl font-bold text-amber-600 mt-1">${summary.openComplaints} / ${summary.pendingGatePasses}</p>
      <p class="text-xs text-slate-500 mt-1">Complaints / Gate Passes</p>
    </div>
  `;

  document.getElementById("hostel-cards").innerHTML = hostels
    .map((h) => {
      const pct = Math.round((h.occupiedBeds / h.totalBeds) * 100);
      const badgeColor =
        h.category === "Girls"
          ? "bg-pink-100 text-pink-700"
          : "bg-sky-100 text-sky-700";
      return `
        <div class="bg-white p-4 rounded-xl border border-slate-200 shadow-sm flex flex-col justify-between">
          <div>
            <div class="flex items-center justify-between gap-2">
              <h3 class="font-semibold text-slate-900">${h.name}</h3>
              <span class="text-xs px-2 py-0.5 rounded-full font-medium ${badgeColor}">${h.category}</span>
            </div>
            <p class="text-xs text-slate-500 mt-1">Warden: ${h.warden}</p>
            <p class="text-xs text-slate-500">Fee: ₹${h.annualFeeINR.toLocaleString("en-IN")}/yr • ${h.totalRooms} rooms</p>
          </div>
          <div class="mt-4">
            <div class="flex justify-between text-xs font-medium mb-1">
              <span>${h.occupiedBeds} occupied</span>
              <span class="text-emerald-600">${h.vacantBeds} vacant</span>
            </div>
            <div class="w-full bg-slate-200 rounded-full h-2">
              <div class="bg-emerald-600 h-2 rounded-full" style="width:${pct}%"></div>
            </div>
          </div>
        </div>
      `;
    })
    .join("");

  renderCharts(hostels, summary);
}

function renderCharts(hostels, summary) {
  const occCtx = document.getElementById("occupancyChart").getContext("2d");
  if (occupancyChartInstance) occupancyChartInstance.destroy();
  occupancyChartInstance = new Chart(occCtx, {
    type: "bar",
    data: {
      labels: hostels.map((h) => h.name.replace(" Hostel", "")),
      datasets: [
        {
          label: "Occupied Beds",
          data: hostels.map((h) => h.occupiedBeds),
          backgroundColor: "#059669",
          borderRadius: 6,
        },
        {
          label: "Vacant Beds",
          data: hostels.map((h) => h.vacantBeds),
          backgroundColor: "#cbd5e1",
          borderRadius: 6,
        },
      ],
    },
    options: {
      responsive: true,
      scales: { y: { beginAtZero: true } },
    },
  });

  const genCtx = document.getElementById("genderChart").getContext("2d");
  if (genderChartInstance) genderChartInstance.destroy();
  genderChartInstance = new Chart(genCtx, {
    type: "doughnut",
    data: {
      labels: ["Boys Hostels (3)", "Girls Hostel (1)"],
      datasets: [
        {
          data: [summary.boysCount, summary.girlsCount],
          backgroundColor: ["#0284c7", "#ec4899"],
        },
      ],
    },
    options: { responsive: true },
  });
}

// // --- STUDENTS ---
// async function loadStudents() {
//   const hostel = document.getElementById("filter-hostel").value;
//   const search = document.getElementById("search-student").value;
//   const params = new URLSearchParams({ hostel, search });
//   const students = await apiFetch(`/api/students?${params.toString()}`);

//   const tbody = document.getElementById("students-tbody");
//   if (!students.length) {
//     tbody.innerHTML = `<tr><td colspan="4" class="p-4 text-center text-slate-400">No students found.</td></tr>`;
//     return;
//   }

//   tbody.innerHTML = students
//     .map(
//       (s) => `
//       <tr>
//         <td class="p-2.5">
//           <div class="font-medium text-slate-900">${s.name}</div>
//           <div class="text-xs text-slate-500">${s.rollNo} • ${s.course} • ${s.phone}</div>
//         </td>
//         <td class="p-2.5">
//           <div class="font-medium">${s.hostelName}</div>
//           <div class="text-xs text-slate-500">Room ${s.roomNo}</div>
//         </td>
//         <td class="p-2.5">
//           <button onclick="toggleFee('${s.id}')" class="text-xs font-medium px-2.5 py-1 rounded-full ${
//             s.feeStatus === "Paid"
//               ? "bg-emerald-100 text-emerald-700"
//               : "bg-amber-100 text-amber-700"
//           }">
//             ${s.feeStatus}
//           </button>
//         </td>
//         <td class="p-2.5 text-right">
//           <button onclick="vacateStudent('${s.id}')" class="text-xs text-rose-600 hover:underline font-medium">
//             Vacate
//           </button>
//         </td>
//       </tr>
//     `
//     )
//     .join("");
// }

// document.getElementById("student-form").addEventListener("submit", async (e) => {
//   e.preventDefault();
//   const payload = Object.fromEntries(new FormData(e.target).entries());
//   try {
//     await apiFetch("/api/students", { method: "POST", body: JSON.stringify(payload) });
//     e.target.reset();
//     showToast("Room allotted successfully!");
//     await Promise.all([loadDashboard(), loadStudents()]);
//   } catch (err) {
//     showToast(err.message, true);
//   }
// });

// window.toggleFee = async (id) => {
//   try {
//     await apiFetch(`/api/students/${id}/fee`, { method: "PATCH" });
//     showToast("Fee status updated.");
//     loadStudents();
//   } catch (err) {
//     showToast(err.message, true);
//   }
// };

// window.vacateStudent = async (id) => {
//   if (!confirm("Vacate this student and free their bed?")) return;
//   try {
//     await apiFetch(`/api/students/${id}`, { method: "DELETE" });
//     showToast("Bed vacated.");
//     await Promise.all([loadDashboard(), loadStudents()]);
//   } catch (err) {
//     showToast(err.message, true);
//   }
// };

// document.getElementById("filter-hostel").addEventListener("change", loadStudents);
// document.getElementById("search-student").addEventListener("input", loadStudents);


let cachedStudents = [];
let visibleStudentsCount = 50;

function renderStudentsTable() {
  const tbody = document.getElementById("students-tbody");
  if (!cachedStudents.length) {
    tbody.innerHTML = `<tr><td colspan="4" class="p-4 text-center text-slate-400">No students found.</td></tr>`;
    return;
  }

  const slice = cachedStudents.slice(0, visibleStudentsCount);
  const rows = slice
    .map(
      (s) => `
      <tr>
        <td class="p-2.5">
          <div class="font-medium text-slate-900">${s.name}</div>
          <div class="text-xs text-slate-500">${s.rollNo} • ${s.course} • ${s.phone}</div>
        </td>
        <td class="p-2.5">
          <div class="font-medium">${s.hostelName}</div>
          <div class="text-xs text-slate-500">Room ${s.roomNo}</div>
        </td>
        <td class="p-2.5">
          <button onclick="toggleFee('${s.id}')" class="text-xs font-medium px-2.5 py-1 rounded-full ${
            s.feeStatus === "Paid"
              ? "bg-emerald-100 text-emerald-700"
              : "bg-amber-100 text-amber-700"
          }">
            ${s.feeStatus}
          </button>
        </td>
        <td class="p-2.5 text-right">
          <button onclick="vacateStudent('${s.id}')" class="text-xs text-rose-600 hover:underline font-medium">
            Vacate
          </button>
        </td>
      </tr>
    `
    )
    .join("");

  const footer = `
    <tr class="bg-slate-50">
      <td colspan="4" class="p-3 text-center text-xs text-slate-600">
        Showing <strong>${slice.length}</strong> of <strong>${cachedStudents.length}</strong> hostellers
        ${
          slice.length < cachedStudents.length
            ? `<button onclick="showMoreStudents()" class="ml-3 px-3 py-1 bg-emerald-600 hover:bg-emerald-700 text-white rounded-md font-medium">Show 50 More</button>
               <button onclick="showAllStudents()" class="ml-1.5 px-3 py-1 bg-slate-200 hover:bg-slate-300 text-slate-700 rounded-md font-medium">Show All</button>`
            : ""
        }
      </td>
    </tr>
  `;

  tbody.innerHTML = rows + footer;
}

window.showMoreStudents = () => {
  visibleStudentsCount += 50;
  renderStudentsTable();
};

window.showAllStudents = () => {
  visibleStudentsCount = cachedStudents.length;
  renderStudentsTable();
};

async function loadStudents() {
  const hostel = document.getElementById("filter-hostel").value;
  const search = document.getElementById("search-student").value;
  const params = new URLSearchParams({ hostel, search });
  cachedStudents = await apiFetch(`/api/students?${params.toString()}`);
  visibleStudentsCount = 50;
  renderStudentsTable();
}
// --- COMPLAINTS ---
async function loadComplaints() {
  const list = await apiFetch("/api/complaints");
  document.getElementById("complaints-list").innerHTML = list
    .map(
      (c) => `
      <div class="p-3.5 rounded-lg border border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div class="font-medium text-sm text-slate-900">
            ${c.category} — ${c.hostelName} (Room ${c.roomNo})
          </div>
          <p class="text-xs text-slate-600 mt-0.5">${c.description}</p>
          <p class="text-xs text-slate-400 mt-1">By ${c.studentName} • ${c.createdAt}</p>
        </div>
        <select onchange="updateComplaint('${c.id}', this.value)" class="border border-slate-300 rounded-lg px-2 py-1 text-xs font-medium">
          <option ${c.status === "Open" ? "selected" : ""}>Open</option>
          <option ${c.status === "In Progress" ? "selected" : ""}>In Progress</option>
          <option ${c.status === "Resolved" ? "selected" : ""}>Resolved</option>
        </select>
      </div>
    `
    )
    .join("");
}

document.getElementById("complaint-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = Object.fromEntries(new FormData(e.target).entries());
  try {
    await apiFetch("/api/complaints", { method: "POST", body: JSON.stringify(payload) });
    e.target.reset();
    showToast("Complaint registered.");
    await Promise.all([loadDashboard(), loadComplaints()]);
  } catch (err) {
    showToast(err.message, true);
  }
});

window.updateComplaint = async (id, status) => {
  try {
    await apiFetch(`/api/complaints/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    showToast(`Complaint marked as ${status}.`);
    loadDashboard();
  } catch (err) {
    showToast(err.message, true);
  }
};

// --- GATE PASSES ---
async function loadGatePasses() {
  const list = await apiFetch("/api/gatepasses");
  document.getElementById("gatepasses-list").innerHTML = list
    .map(
      (g) => `
      <div class="p-3.5 rounded-lg border border-slate-200 flex flex-wrap items-center justify-between gap-3">
        <div>
          <div class="font-medium text-sm text-slate-900">${g.studentName} (${g.rollNo})</div>
          <p class="text-xs text-slate-600">${g.hostelName} • ${g.reason}</p>
          <p class="text-xs text-slate-400 mt-0.5">${g.outDate} to ${g.returnDate}</p>
        </div>
        <div class="flex items-center gap-2">
          <span class="text-xs font-medium px-2.5 py-1 rounded-full ${
            g.status === "Approved"
              ? "bg-emerald-100 text-emerald-700"
              : g.status === "Rejected"
              ? "bg-rose-100 text-rose-700"
              : "bg-amber-100 text-amber-700"
          }">${g.status}</span>
          <button onclick="updateGatePass('${g.id}', 'Approved')" class="text-xs px-2 py-1 bg-emerald-600 text-white rounded">Approve</button>
          <button onclick="updateGatePass('${g.id}', 'Rejected')" class="text-xs px-2 py-1 bg-rose-600 text-white rounded">Reject</button>
        </div>
      </div>
    `
    )
    .join("");
}

document.getElementById("gatepass-form").addEventListener("submit", async (e) => {
  e.preventDefault();
  const payload = Object.fromEntries(new FormData(e.target).entries());
  try {
    await apiFetch("/api/gatepasses", { method: "POST", body: JSON.stringify(payload) });
    e.target.reset();
    showToast("Gate pass requested.");
    await Promise.all([loadDashboard(), loadGatePasses()]);
  } catch (err) {
    showToast(err.message, true);
  }
});

window.updateGatePass = async (id, status) => {
  try {
    await apiFetch(`/api/gatepasses/${id}`, {
      method: "PATCH",
      body: JSON.stringify({ status }),
    });
    showToast(`Gate pass ${status}.`);
    await Promise.all([loadDashboard(), loadGatePasses()]);
  } catch (err) {
    showToast(err.message, true);
  }
};

// --- MESS MENU ---
async function loadMessMenu() {
  const menu = await apiFetch("/api/mess");
  document.getElementById("mess-tbody").innerHTML = menu
    .map(
      (m) => `
      <tr>
        <td class="p-3 font-semibold text-slate-900">${m.day}</td>
        <td class="p-3 text-slate-600">${m.breakfast}</td>
        <td class="p-3 text-slate-600">${m.lunch}</td>
        <td class="p-3 text-slate-600">${m.snacks}</td>
        <td class="p-3 text-slate-600">${m.dinner}</td>
        <td class="p-3 text-right">
          <button onclick="editMessDay('${m.day}', '${m.breakfast.replace(/'/g, "")}', '${m.lunch.replace(/'/g, "")}', '${m.snacks.replace(/'/g, "")}', '${m.dinner.replace(/'/g, "")}')" class="text-xs text-emerald-600 hover:underline font-medium">
            Edit
          </button>
        </td>
      </tr>
    `
    )
    .join("");
}

window.editMessDay = async (day, b, l, s, d) => {
  const breakfast = prompt(`${day} Breakfast:`, b);
  if (breakfast === null) return;
  const lunch = prompt(`${day} Lunch:`, l);
  if (lunch === null) return;
  const snacks = prompt(`${day} Evening Snacks:`, s);
  if (snacks === null) return;
  const dinner = prompt(`${day} Dinner:`, d);
  if (dinner === null) return;

  try {
    await apiFetch(`/api/mess/${day}`, {
      method: "PUT",
      body: JSON.stringify({ breakfast, lunch, snacks, dinner }),
    });
    showToast(`${day} menu updated.`);
    loadMessMenu();
  } catch (err) {
    showToast(err.message, true);
  }
};

// --- INITIALIZE ---
async function init() {
  await checkBackendHealth();
  await Promise.all([
    loadDashboard(),
    loadStudents(),
    loadComplaints(),
    loadGatePasses(),
    loadMessMenu(),
  ]);
}

init();