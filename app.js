const times = ["09:00", "10:00", "11:00", "14:00", "15:00", "16:00"];

// Inputs
const dateInput = document.getElementById("date");
const timeSelect = document.getElementById("time");
const nameInput = document.getElementById("name");
const emailInput = document.getElementById("email");
const phoneInput = document.getElementById("phone");
const notesInput = document.getElementById("notes");

// UI
const admin = document.getElementById("admin");
const ok = document.getElementById("ok");
const fail = document.getElementById("fail");
const form = document.getElementById("bookingForm");
const clearBtn = document.getElementById("clear");

// Fecha actual
const today = new Date().toISOString().split("T")[0];
dateInput.min = today;
dateInput.value = today;

// ===== STORAGE =====
function getBookings() {
  return JSON.parse(localStorage.getItem("bookings")) || [];
}

function saveBookings(data) {
  localStorage.setItem("bookings", JSON.stringify(data));
}

// ===== HORARIOS =====
function loadTimes() {
  timeSelect.innerHTML = "";

  const base = document.createElement("option");
  base.textContent = "Selecciona un horario";
  base.disabled = true;
  base.selected = true;
  timeSelect.appendChild(base);

  const bookings = getBookings();
  const now = new Date();

  const available = times.filter((time) => {
    const [h, m] = time.split(":");
    const slot = new Date(dateInput.value);
    slot.setHours(h, m, 0, 0);

    if (dateInput.value === today && slot <= now) return false;

    return !bookings.some((b) => b.date === dateInput.value && b.time === time);
  });

  if (!available.length) {
    base.textContent = "No hay horarios disponibles";
    return;
  }

  available.forEach((time) => {
    const opt = document.createElement("option");
    opt.value = time;
    opt.textContent = time;
    timeSelect.appendChild(opt);
  });
}

// ===== ADMIN =====
function renderAdmin() {
  const bookings = getBookings();
  admin.innerHTML = bookings.length ? "" : "Sin reservas";

  bookings.forEach((b, index) => {
    const div = document.createElement("div");
    div.className = "admin-item";

    div.innerHTML = `
      <strong>${b.date} ${b.time}</strong><br>
      ${b.name}<br>
      ${b.email}<br>
      ${b.phone}<br>
      <small>${b.notes || "Sin notas"}</small>
      <br><br>
      <button class="small danger" onclick="deleteBooking(${index})">Eliminar</button>
    `;

    admin.appendChild(div);
  });
}

window.deleteBooking = (index) => {
  if (!confirm("¿Eliminar esta cita?")) return;
  const bookings = getBookings();
  bookings.splice(index, 1);
  saveBookings(bookings);
  renderAdmin();
  loadTimes();
};

// ===== GUARDAR =====
form.addEventListener("submit", (e) => {
  e.preventDefault();
  ok.style.display = fail.style.display = "none";

  const booking = {
    date: dateInput.value,
    time: timeSelect.value,
    name: nameInput.value,
    email: emailInput.value,
    phone: phoneInput.value,
    notes: notesInput.value,
    createdAt: new Date().toISOString(),
  };

  const bookings = getBookings();

  if (
    bookings.some((b) => b.date === booking.date && b.time === booking.time)
  ) {
    fail.style.display = "block";
    return;
  }

  bookings.push(booking);
  saveBookings(bookings);

  ok.style.display = "block";
  form.reset();
  dateInput.value = today;
  loadTimes();
  renderAdmin();
});

// ===== ELIMINAR TODAS =====
clearBtn.addEventListener("click", () => {
  if (!confirm("¿Eliminar todas las reservas?")) return;
  localStorage.removeItem("bookings");
  renderAdmin();
  loadTimes();
});

// ===== INIT =====
dateInput.addEventListener("change", loadTimes);
renderAdmin();
loadTimes();
