/* ===============================
   SAFE LOGIN USER RESOLVER
================================ */
function getLoggedInUser() {
  try {
    const user = JSON.parse(localStorage.getItem("loggedInUser")) || {};
    return {
      name: user.name || user.fullName || user.username || "Guest User",
      role: user.role || user.userRole || "End User",
    };
  } catch {
    return { name: "Guest User", role: "End User" };
  }
}

const loggedInUser = getLoggedInUser();

/* ===============================
   VERSIONED SAMPLE DATA SEED
================================ */
const DATA_VERSION = "v3";
const storedVersion = localStorage.getItem("tickets_version");
const hasTickets = !!localStorage.getItem("tickets");

if (!hasTickets || storedVersion !== DATA_VERSION) {
  const sampleTickets = [
    {
      number: "TCK-001",
      shortDescription: "Login page not loading",
      description: "Users cannot access the login page",
      priority: "High",
      state: "Open",
      openedBy: loggedInUser.name,
      openedDate: "2025-01-02 10:00",
    },
  ];

  localStorage.setItem("tickets", JSON.stringify(sampleTickets));
  localStorage.setItem("tickets_version", DATA_VERSION);
}

/* ===============================
   USER INFO (TOP RIGHT)
================================ */
document.getElementById("username").textContent = loggedInUser.name;
document.getElementById("userAvatar").textContent =
  loggedInUser.name.charAt(0).toUpperCase();

/* ===============================
   STATE & ELEMENTS
================================ */
let tickets = JSON.parse(localStorage.getItem("tickets")) || [];

const searchInput = document.getElementById("searchInput");
const priorityFilter = document.getElementById("priorityFilter");
const stateFilter = document.getElementById("stateFilter");
const tableContainer = document.getElementById("tableContainer");

/* ===============================
   DATE FORMATTER
================================ */
function formatOpenedDate(dateStr) {
  if (!dateStr) return "";
  const isoStr = dateStr.replace(" ", "T");
  const d = new Date(isoStr);
  if (isNaN(d)) return dateStr;

  const yyyy = d.getFullYear();
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const dd = String(d.getDate()).padStart(2, "0");
  const hh = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");

  return `${yyyy}-${mm}-${dd} ${hh}:${min}`;
}

/* ===============================
   RENDER TICKETS
================================ */
function renderTickets() {
  const searchText = (searchInput.value || "").toLowerCase();
  const priority = priorityFilter.value;
  const state = stateFilter.value;

  const filteredTickets = tickets.filter((t) =>
    (
      (t.number || "") +
      (t.shortDescription || t.description || "") +
      (t.openedBy || "") +
      (t.openedDate || "")
    )
      .toLowerCase()
      .includes(searchText) &&
    (priority === "" || t.priority === priority) &&
    (state === "" || t.state === state)
  );

  if (!filteredTickets.length) {
    tableContainer.innerHTML = `
      <div class="empty-state">
        <h2>No tickets found</h2>
        <p>Create a new ticket to get started</p>
      </div>
    `;
    return;
  }

  tableContainer.innerHTML = `
    <table>
      <thead>
        <tr>
          <th>Number</th>
          <th>Short Description</th>
          <th>Priority</th>
          <th>State</th>
          <th>Opened By</th>
          <th>Opened Date</th>
        </tr>
      </thead>
      <tbody>
        ${filteredTickets
          .map(
            (t) => `
          <tr>
            <td data-label="Number">
              <a href="ticket-details.html?ticket=${encodeURIComponent(t.number)}"
                 style="color:#1D4ED8;text-decoration:none;">
                ${t.number}
              </a>
            </td>

            <td data-label="Short Description">
              ${t.shortDescription || t.description || "-"}
            </td>

            <td data-label="Priority">${t.priority}</td>
            <td data-label="State">${t.state}</td>
            <td data-label="Opened By">${t.openedBy}</td>
            <td data-label="Opened Date">
              ${formatOpenedDate(t.openedDate)}
            </td>
          </tr>
        `
          )
          .join("")}
      </tbody>
    </table>
  `;
}

/* ===============================
   NAV HELPERS
================================ */
const hamburgerBtn = document.getElementById("hamburgerBtn");
const mobileMenu = document.getElementById("mobileMenu");

function toggleMenu() {
  mobileMenu.style.display =
    mobileMenu.style.display === "block" ? "none" : "block";
}

function showTickets() {
  window.location.href = "ticket-list.html";
}

function showReports() {
  window.location.href = "reports.html";
}

function showAbout() {
  window.location.href = "about.html";
}

hamburgerBtn.addEventListener("click", toggleMenu);

window.addEventListener("resize", () => {
  if (window.innerWidth > 768) {
    mobileMenu.style.display = "none";
  }
});

/* ===============================
   EVENTS
================================ */
searchInput.addEventListener("input", renderTickets);
priorityFilter.addEventListener("change", renderTickets);
stateFilter.addEventListener("change", renderTickets);

/* ===============================
   INIT
================================ */
renderTickets();

/* ===============================
   EXPOSE GLOBALS
================================ */
window.toggleMenu = toggleMenu;
window.showTickets = showTickets;
window.showReports = showReports;
window.showAbout = showAbout;
