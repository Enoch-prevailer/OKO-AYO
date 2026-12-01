const WHATSAPP = "2347078559046";

const form = document.getElementById("orderForm");
const serviceType = document.getElementById("serviceType");
const rideFields = document.getElementById("rideFields");
const logisticsFields = document.getElementById("logisticsFields");
const tabs = document.querySelectorAll(".service-tab");

const els = {
  name: document.getElementById("customerName"),
  phone: document.getElementById("phone"),
  willingPay: document.getElementById("willingPay"),
  pickup: document.getElementById("pickup"),
  destination: document.getElementById("destination"),
  date: document.getElementById("rideDate"),
  time: document.getElementById("rideTime"),
  trip: document.getElementById("tripType"),
  passengers: document.getElementById("passengers"),
  logisticsPickup: document.getElementById("logisticsPickup"),
  logisticsDestination: document.getElementById("logisticsDestination"),
  packageType: document.getElementById("packageType"),
  packageSize: document.getElementById("packageSize"),
  logisticsNotes: document.getElementById("logisticsNotes"),
  note: document.getElementById("note")
};

const summary = {
  service: document.getElementById("summaryService"),
  icon: document.getElementById("summaryIcon"),
  title: document.getElementById("summaryTitle"),
  text: document.getElementById("summaryText"),
  name: document.getElementById("sName"),
  pickup: document.getElementById("sPickup"),
  destination: document.getElementById("sDestination"),
  date: document.getElementById("sDate"),
  fare: document.getElementById("estimatedFare")
};

const today = new Date();
els.date.min = today.toISOString().split("T")[0];

tabs.forEach(tab => {
  tab.addEventListener("click", () => {
    const service = tab.dataset.service;
    tabs.forEach(t => t.classList.remove("active"));
    tab.classList.add("active");
    serviceType.value = service;

    const ride = service === "ride";
    rideFields.classList.toggle("hidden", !ride);
    logisticsFields.classList.toggle("hidden", ride);

    summary.service.textContent = ride ? "RIDE" : "LOGISTICS";
    summary.icon.textContent = ride ? "🚗" : "📦";
    summary.title.textContent = ride ? "Your Ride" : "Your Logistics Order";
    summary.text.textContent = ride
      ? "Enter your pickup and destination to see your order summary."
      : "Tell us what you need moved and where it should go.";

    // Required fields only apply to the active service.
    els.pickup.required = ride;
    els.destination.required = ride;
    els.date.required = ride;
    els.time.required = ride;
    els.logisticsPickup.required = !ride;
    els.logisticsDestination.required = !ride;

    updateSummary();
  });
});

function na(value) {
  return value && value.trim() ? value.trim() : "—";
}

function formatDateTime() {
  if (!els.date.value && !els.time.value) return "—";
  const date = els.date.value || "Date not set";
  const time = els.time.value || "Time not set";
  return `${date} • ${time}`;
}

// This is intentionally an estimate, not a fixed fare.
// You can replace this later with your actual Ogbomoso pricing rules.
function estimateFare() {
  if (serviceType.value !== "ride") return "Quote";

  const pickup = els.pickup.value.trim();
  const destination = els.destination.value.trim();
  if (!pickup || !destination) return "—";

  let fare = 5000;
  if (els.trip.value === "round-trip") fare += 2000;
  fare += Math.max(0, Number(els.passengers.value) - 2) * 100;

  return "₦" + fare.toLocaleString("en-NG");
}

function updateSummary() {
  const ride = serviceType.value === "ride";

  summary.name.textContent = na(els.name.value);
  summary.pickup.textContent = na(ride ? els.pickup.value : els.logisticsPickup.value);
  summary.destination.textContent = na(ride ? els.destination.value : els.logisticsDestination.value);
  summary.date.textContent = ride ? formatDateTime() : "Flexible";
  summary.fare.textContent = estimateFare();
}

form.addEventListener("input", updateSummary);
form.addEventListener("change", updateSummary);

form.addEventListener("submit", (event) => {
  event.preventDefault();

  const ride = serviceType.value === "ride";

  const name = na(els.name.value);
  const phone = na(els.phone.value);
  const offer = Number(els.willingPay.value);

  if (!Number.isFinite(offer) || offer < 3000) {
    alert("Your offer must not be less than ₦3,000.");
    els.willingPay.focus();
    return;
  }

  let message = "";

  if (ride) {
    message = [
      " *NEW OKÓ AYÓ RIDE ORDER*",
      "",
      `*Customer:* ${name}`,
      `*Phone:* ${phone}`,
      `*Pickup:* ${na(els.pickup.value)}`,
      `*Destination:* ${na(els.destination.value)}`,
      `*Trip:* ${els.trip.value}`,
      `*Passengers:* ${els.passengers.value}`,
      `*Date:* ${na(els.date.value)}`,
      `*Time:* ${na(els.time.value)}`,
      `*Customer's Offer:* ₦${Number(els.willingPay.value).toLocaleString("en-NG")}`,
      `*Note:* ${na(els.note.value)}`,
      "",
      "Please confirm availability and final fare. Thank you."
    ].join("\n");
  } else {
    message = [
      "📦 *NEW OKÓ AYÓ LOGISTICS ORDER*",
      "",
      `*Customer:* ${name}`,
      `*Phone:* ${phone}`,
      `*Pickup:* ${na(els.logisticsPickup.value)}`,
      `*Delivery:* ${na(els.logisticsDestination.value)}`,
      `*Package:* ${els.packageType.value}`,
      `*Size:* ${els.packageSize.value}`,
      `*Customer's Offer:* ₦${Number(els.willingPay.value).toLocaleString("en-NG")}`,
      `*Details:* ${na(els.logisticsNotes.value)}`,
      `*Note:* ${na(els.note.value)}`,
      "",
      "Please confirm availability and logistics fee. Thank you."
    ].join("\n");
  }

  const url = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(message)}`;
  window.open(url, "_blank", "noopener");
});

updateSummary();
