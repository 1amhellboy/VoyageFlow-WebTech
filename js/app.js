const storageKey = "voyageflow_trips";

const state = {
  currentStep: 0,
  steps: [],
  plannerData: {}
};

const sampleDestinations = [
  {
    name: "Lisbon + Cascais",
    blurb: "Tile-clad hills, surfable coastlines, custard mornings.",
    region: "europe",
    budget: "mid",
    duration: "medium",
    tags: ["Creative breaks", "Sunset walks"]
  },
  {
    name: "Kyoto Seasons",
    blurb: "Teahouse calm, moss gardens, springtime rituals.",
    region: "asia",
    budget: "high",
    duration: "long",
    tags: ["Culture", "Slow travel"]
  },
  {
    name: "Patagonia Traverse",
    blurb: "Wind-brushed peaks, emerald lagoons, hearty lodges.",
    region: "americas",
    budget: "high",
    duration: "long",
    tags: ["Epic hikes", "Glaciers"]
  },
  {
    name: "Cartagena Escape",
    blurb: "Old-town balconies, salsa at dusk, island hopping.",
    region: "americas",
    budget: "mid",
    duration: "short",
    tags: ["Colorful streets", "Seafood"]
  },
  {
    name: "Marrakech & Atlas",
    blurb: "Spice markets, riad courtyards, rose desert light.",
    region: "africa",
    budget: "low",
    duration: "medium",
    tags: ["Markets", "Mountain daytrips"]
  },
  {
    name: "Hanoi to Hạ Long",
    blurb: "Heritage cafés, misty limestone isles, night markets.",
    region: "asia",
    budget: "low",
    duration: "medium",
    tags: ["Food lovers", "Boat life"]
  }
];

const sampleItineraries = [
  {
    id: "azores",
    title: "Azores Caldera Loop",
    location: "São Miguel, Portugal",
    summary: "Volcanic lakes, thermal baths, whale watching.",
    days: [
      {
        day: "Day 1",
        focus: "Ponta Delgada arrival",
        notes: [
          "Check into a renovated quinta",
          "Sunset at Portas do Mar with limpets + vinho verde"
        ]
      },
      {
        day: "Day 2",
        focus: "Sete Cidades & tea terraces",
        notes: [
          "Blue + Green lake viewpoints at sunrise",
          "Gorreana tea tasting, picnic with local cheese"
        ]
      },
      {
        day: "Day 3",
        focus: "Thermal slow day",
        notes: [
          "Furnas thermal soak",
          "Côzido lunch cooked in volcanic soil",
          "Evening whale-watching brief"
        ]
      }
    ]
  },
  {
    id: "kyoto",
    title: "Kyoto Craft Circuit",
    location: "Kyoto, Japan",
    summary: "Seasonal bites, maker workshops, tranquil stays.",
    days: [
      {
        day: "Day 1",
        focus: "Eastern temples",
        notes: ["Philosopher’s Path stroll", "Kaiseki dinner near Gion"]
      },
      {
        day: "Day 2",
        focus: "Artisan day",
        notes: [
          "Indigo dyeing workshop in Arashiyama",
          "Forest train + bamboo grove at dawn"
        ]
      },
      {
        day: "Day 3",
        focus: "Tea + markets",
        notes: [
          "Uji tea ceremony",
          "Nishiki market bites",
          "Sake tasting along the Kamo"
        ]
      }
    ]
  }
];

function $(selector, scope = document) {
  return scope.querySelector(selector);
}

function $all(selector, scope = document) {
  return Array.from(scope.querySelectorAll(selector));
}

function getTrips() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || [];
  } catch {
    return [];
  }
}

function setTrips(trips) {
  localStorage.setItem(storageKey, JSON.stringify(trips));
}

function saveTrip(trip) {
  const trips = getTrips();
  trips.push({ ...trip, savedAt: new Date().toISOString() });
  setTrips(trips);
  return trips;
}

function clearTrips() {
  localStorage.removeItem(storageKey);
}

function initGlobal() {
  const yearEl = document.querySelector("[data-year]");
  if (yearEl) {
    yearEl.textContent = new Date().getFullYear();
  }

  const savedStat = document.querySelector("[data-stat='saved-count']");
  if (savedStat) {
    savedStat.textContent = getTrips().length.toString().padStart(2, "0");
  }

  const searchForm = document.querySelector("[data-action='search-form']");
  if (searchForm) {
    searchForm.addEventListener("submit", (e) => {
      e.preventDefault();
      const term = searchForm.querySelector("input").value.trim();
      if (term) {
        window.location.href = "discover.html";
      }
    });
  }
}

function renderDestinations(filter = {}) {
  const list = document.querySelector("[data-destination-list]");
  if (!list) return;

  const filtered = sampleDestinations.filter((dest) => {
    const regionMatch = filter.region === "all" || dest.region === filter.region || !filter.region;
    const budgetMatch = filter.budget === "all" || dest.budget === filter.budget || !filter.budget;
    const durationMatch = filter.duration === "all" || dest.duration === filter.duration || !filter.duration;
    return regionMatch && budgetMatch && durationMatch;
  });

  list.innerHTML = filtered
    .map(
      (dest) => `
        <article class="card" data-region="${dest.region}">
          <div>
            <h3>${dest.name}</h3>
            <p>${dest.blurb}</p>
          </div>
          <div class="tag-row">
            <span>${dest.region}</span>
            <span>${dest.duration}</span>
            <span>${dest.budget}</span>
          </div>
          <div class="chip-row">
            ${dest.tags.map((tag) => `<span class="chip">${tag}</span>`).join("")}
          </div>
        </article>
      `
    )
    .join("");

  if (!filtered.length) {
    list.innerHTML = `<p class="placeholder">No destinations match that filter. Adjust the sliders.</p>`;
  }
}

function initFilters() {
  const panel = document.querySelector("[data-filter-panel]");
  if (!panel) return;

  const selects = $all("select", panel);
  const filterValues = { region: "all", budget: "all", duration: "all" };

  selects.forEach((select) => {
    select.addEventListener("change", () => {
      filterValues[select.name] = select.value;
      renderDestinations(filterValues);
    });
  });

  renderDestinations(filterValues);
}

function updateSummary() {
  const summary = document.querySelector("[data-summary]");
  if (!summary) return;

  const entries = Object.entries(state.plannerData)
    .filter(([, value]) => value && value !== "0")
    .map(([key, value]) => `<li><strong>${key}:</strong> ${value}</li>`);

  summary.innerHTML = entries.length ? `<ul>${entries.join("")}</ul>` : "<p>Fill the steps to see a quick overview.</p>";
}

function gatherStepData(stepEl) {
  const inputs = $all("input, select, textarea", stepEl);
  inputs.forEach((input) => {
    state.plannerData[input.name] = input.value;
  });
  updateSummary();
}

function initPlanner() {
  const planner = document.querySelector("[data-planner]");
  if (!planner) return;

  state.steps = $all(".step", planner);
  const nextBtn = document.querySelector("[data-action='next-step']");
  const prevBtn = document.querySelector("[data-action='prev-step']");
  const progress = document.querySelector("[data-progress] .progress-bar");

  function setStep(index) {
    state.currentStep = Math.min(Math.max(index, 0), state.steps.length - 1);
    state.steps.forEach((step, idx) => step.classList.toggle("active", idx === state.currentStep));
    prevBtn.disabled = state.currentStep === 0;
    nextBtn.textContent = state.currentStep === state.steps.length - 1 ? "Save trip" : "Next";
    if (progress) {
      const width = ((state.currentStep + 1) / state.steps.length) * 100;
      progress.style.width = `${width}%`;
    }
  }

  nextBtn.addEventListener("click", () => {
    const activeStep = state.steps[state.currentStep];
    gatherStepData(activeStep);

    if (state.currentStep === state.steps.length - 1) {
      saveTrip(state.plannerData);
      nextBtn.textContent = "Saved ✔";
      nextBtn.disabled = true;
      setTimeout(() => {
        nextBtn.disabled = false;
        nextBtn.textContent = "Next";
        state.plannerData = {};
        state.steps.forEach((step) => {
          const fields = $all("input, textarea", step);
          fields.forEach((field) => {
            if (field.type === "number") field.value = field.min || 1;
            else field.value = "";
          });
        });
        updateSummary();
        setStep(0);
      }, 1600);
    } else {
      setStep(state.currentStep + 1);
    }
  });

  prevBtn.addEventListener("click", () => {
    setStep(state.currentStep - 1);
  });

  setStep(0);
}

function initDashboard() {
  const list = document.querySelector("[data-saved-list]");
  if (!list) return;

  function render() {
    const trips = getTrips();
    if (!trips.length) {
      list.innerHTML = `<p class="placeholder">No trips yet. Create one in the planner.</p>`;
      return;
    }

    list.innerHTML = trips
      .map(
        (trip) => `
          <article class="card">
            <div>
              <h3>${trip.destination || "Unnamed trip"}</h3>
              <p>${trip.dates || "Flexible dates"} • ${trip.vibe || "Any vibe"}</p>
            </div>
            <div class="tag-row">
              <span>${trip.climate || "Any climate"}</span>
              <span>${trip.pace || "Flexible pace"}</span>
              <span>${trip.travelers || 1} travelers</span>
            </div>
            <p class="microcopy">Saved ${new Date(trip.savedAt).toLocaleDateString()}</p>
          </article>
        `
      )
      .join("");
  }

  const clearBtn = document.querySelector("[data-action='clear-trips']");
  if (clearBtn) {
    clearBtn.addEventListener("click", () => {
      clearTrips();
      render();
    });
  }

  render();
}

function initItineraryPage() {
  const selector = document.querySelector("[data-itinerary-selector]");
  const display = document.querySelector("[data-itinerary-display]");
  if (!selector || !display) return;

  selector.innerHTML = sampleItineraries
    .map((item) => `<option value="${item.id}">${item.title}</option>`)
    .join("");

  function renderItinerary(id) {
    const itinerary = sampleItineraries.find((item) => item.id === id);
    if (!itinerary) return;

    display.innerHTML = `
      <div>
        <h2>${itinerary.title}</h2>
        <p class="lead">${itinerary.location} — ${itinerary.summary}</p>
      </div>
      ${itinerary.days
        .map(
          (day) => `
          <div class="day-block">
            <strong>${day.day}</strong>
            <p>${day.focus}</p>
            <ul>${day.notes.map((note) => `<li>${note}</li>`).join("")}</ul>
          </div>
        `
        )
        .join("")}
    `;
  }

  const renderBtn = document.querySelector("[data-action='render-itinerary']");
  if (renderBtn) {
    renderBtn.addEventListener("click", () => renderItinerary(selector.value));
  }

  renderItinerary(sampleItineraries[0].id);
}

document.addEventListener("DOMContentLoaded", () => {
  initGlobal();
  initFilters();
  initPlanner();
  initDashboard();
  initItineraryPage();
});

