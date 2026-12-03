/**
 * Training Week
 * Plain script for day switching, exercise cards, image preview,
 * and completion saved in localStorage.
 *
 * Image filenames are edited in EXERCISE_IMAGES.
 * Files belong in assets/exercises/, next to index.html.
 */

/* ------------------------------------------------------------------ */
/* Image map — change a filename here if you replace a reference.    */
/* Repeated movements point at the matching plate.                   */
/* ------------------------------------------------------------------ */

/* ------------------------------------------------------------------ */
/* State                                                               */
/* ------------------------------------------------------------------ */

const dom = {
  grid: document.getElementById("exercise-grid"),
  tabs: document.querySelectorAll(".day-tab"),
  dayNav: document.querySelector(".day-nav"),
  metricDay: document.getElementById("metric-day"),
  metricCategory: document.getElementById("metric-category"),
  metricExercises: document.getElementById("metric-exercises"),
  metricSets: document.getElementById("metric-sets"),
  metricWeek: document.getElementById("metric-week"),
  metricWeekTotal: document.getElementById("metric-week-total"),
  weekBars: document.getElementById("week-bars"),
  sessionTitle: document.getElementById("session-title"),
  sessionCount: document.getElementById("session-count"),
  dayFill: document.getElementById("day-progress-fill"),
  resetBtn: document.getElementById("reset-day"),
  lightbox: document.getElementById("lightbox"),
  lightboxImg: document.getElementById("lightbox-img"),
  lightboxCaption: document.getElementById("lightbox-caption"),
  lightboxClose: document.getElementById("lightbox-close")
};

let currentDayId = "mon";
let progress = {};
let resetTimer = null;
let lastFocus = null;

function slug(value) {
  return String(value)
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

let cardio = loadCardio();

function loadCardio() {
  try {
    const raw = localStorage.getItem(CARDIO_KEY);
    const parsed = raw ? JSON.parse(raw) : null;
    const activity = CARDIO_OPTIONS.some((option) => option.id === (parsed && parsed.activity))
      ? parsed.activity
      : "walking";
    const duration = CARDIO_DURATIONS.indexOf(parsed && parsed.duration) >= 0 ? parsed.duration : "20";
    return { activity: activity, duration: duration };
  } catch (error) {
    return { activity: "walking", duration: "20" };
  }
}

function saveCardio() {
  try {
    localStorage.setItem(CARDIO_KEY, JSON.stringify(cardio));
  } catch (error) {
    /* Choice still applies for this visit. */
  }
}

function applyCardio(day) {
  const option = CARDIO_OPTIONS.find((item) => item.id === cardio.activity) || CARDIO_OPTIONS[0];
  const exercise = day.exercises[0];
  exercise.name = option.name;
  exercise.duration = cardio.duration;
  exercise.durationUnit = "Minutes";
  exercise.image = option.image;
  exercise.plain = !option.image;
  exercise.description = option.description;
  exercise.category = "Cardio";
  exercise.equipment = "None";
}

function assignIds() {
  WEEK.forEach((day) => {
    day.exercises.forEach((exercise) => {
      exercise.id = day.id + ":" + (exercise.key || slug(exercise.name));
    });
  });
}

function isLibrary() {
  return currentDayId === "library";
}

function getDay(dayId) {
  return WEEK.find((day) => day.id === dayId) || WEEK[0];
}

function prescribedSets(day) {
  return day.exercises.reduce((total, exercise) => total + (exercise.sets || 0), 0);
}

function dayCompletion(day) {
  const total = day.exercises.length;
  const done = day.exercises.filter((exercise) => progress[exercise.id]).length;
  return { done, total };
}

function weekCompletion() {
  return WEEK.reduce(
    (summary, day) => {
      const count = dayCompletion(day);
      summary.done += count.done;
      summary.total += count.total;
      return summary;
    },
    { done: 0, total: 0 }
  );
}

function imageFile(key) {
  return EXERCISE_IMAGES[key] || "";
}

function imagePath(key) {
  const file = imageFile(key);
  return file ? IMAGE_DIR + file : "";
}

/* ------------------------------------------------------------------ */
/* Persistence                                                         */
/* ------------------------------------------------------------------ */

function loadProgress() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) return {};
    const known = {};
    WEEK.forEach((day) => {
      day.exercises.forEach((exercise) => {
        if (parsed[exercise.id] === true) known[exercise.id] = true;
      });
    });
    return known;
  } catch (error) {
    return {};
  }
}

function saveProgress() {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(progress));
  } catch (error) {
    /* Storage can be blocked. The session still tracks checks in memory. */
  }
}

/* ------------------------------------------------------------------ */
/* Rendering                                                           */
/* ------------------------------------------------------------------ */

function rxBlock(value, unit) {
  const block = document.createElement("div");
  const num = document.createElement("span");
  const label = document.createElement("span");
  num.className = "rx-num";
  label.className = "rx-unit";
  num.textContent = value;
  label.textContent = unit;
  block.append(num, label);
  return block;
}

function buildPrescription(exercise) {
  const rx = document.createElement("div");
  rx.className = "rx";

  if (exercise.duration) {
    rx.append(rxBlock(exercise.duration, exercise.durationUnit));
    return rx;
  }

  if (exercise.sets == null) {
    rx.append(rxBlock("—", "Reference"));
    return rx;
  }

  const setUnit = exercise.sets === 1 ? "Set" : "Sets";
  const repUnit = exercise.repsDetail || "Reps";
  const times = document.createElement("span");
  times.className = "rx-times";
  times.textContent = "×";
  rx.append(rxBlock(String(exercise.sets), setUnit), times, rxBlock(String(exercise.reps), repUnit));
  return rx;
}

function createCard(exercise, index, trackable) {
  const tracked = trackable !== false && exercise.id;
  const card = document.createElement("article");
  card.className = "card";
  if (exercise.id) card.dataset.id = exercise.id;
  if (tracked && progress[exercise.id]) card.classList.add("is-complete");

  const file = imageFile(exercise.image);
  const src = imagePath(exercise.image);

  let media = document.createElement("button");
  media.type = "button";
  media.className = "card-media";
  media.dataset.src = src;
  media.dataset.name = exercise.name;
  media.setAttribute("aria-label", "Open a larger reference for " + exercise.name);

  const img = document.createElement("img");
  img.alt = "Diagram showing how to perform " + exercise.name;
  img.decoding = "async";

  const fallback = document.createElement("span");
  fallback.className = "media-fallback";
  const fallbackTitle = document.createElement("strong");
  const fallbackFile = document.createElement("span");
  fallbackTitle.textContent = "Reference unavailable";
  fallbackFile.textContent = file || "No image mapped";
  fallback.append(fallbackTitle, fallbackFile);

  const hint = document.createElement("span");
  hint.className = "media-hint";
  hint.textContent = "View";

  const flag = document.createElement("span");
  flag.className = "complete-flag";
  flag.textContent = "Complete";

  if (exercise.plain) {
    media = null;
  } else if (!src) {
    media.classList.add("is-missing");
    media.disabled = true;
  } else {
    img.src = src;
    img.addEventListener("load", () => {
      img.classList.add("is-ready");
    });
    img.addEventListener("error", () => {
      media.classList.add("is-missing");
      media.disabled = true;
    });
  }

  if (media) media.append(img, fallback, hint, flag);

  const body = document.createElement("div");
  body.className = "card-body";

  const copy = document.createElement("div");
  copy.className = "card-copy";

  const indexEl = document.createElement("p");
  indexEl.className = "card-index";
  indexEl.textContent = String(index + 1).padStart(2, "0");

  const name = document.createElement("h3");
  name.className = "card-name";
  name.textContent = exercise.name;

  const desc = document.createElement("p");
  desc.className = "card-desc";
  desc.textContent = exercise.description;

  copy.append(indexEl, name, desc, buildPrescription(exercise));

  const meta = document.createElement("div");
  meta.className = "card-meta";

  const tag = document.createElement("span");
  tag.className = "tag";
  tag.textContent = exercise.category;

  const equipBlock = document.createElement("div");
  equipBlock.className = "equip-block";
  const equipKey = document.createElement("span");
  equipKey.className = "meta-key";
  equipKey.textContent = "Equipment";
  const equip = document.createElement("span");
  equip.className = "equip";
  equip.textContent = exercise.equipment;
  equipBlock.append(equipKey, equip);

  if (tracked) {
    const check = document.createElement("label");
    check.className = "check";
    const input = document.createElement("input");
    input.type = "checkbox";
    input.checked = Boolean(progress[exercise.id]);
    input.setAttribute("aria-label", "Mark " + exercise.name + " complete");
    const box = document.createElement("span");
    box.className = "check-box";
    box.setAttribute("aria-hidden", "true");
    const checkLabel = document.createElement("span");
    checkLabel.className = "check-label";
    checkLabel.textContent = "Done";
    check.append(input, box, checkLabel);
    meta.append(check);
  }

  meta.insertBefore(equipBlock, meta.firstChild);
  meta.insertBefore(tag, meta.firstChild);
  body.append(copy, meta);
  if (exercise.plain) {
    const band = document.createElement("div");
    band.className = "card-plain";
    band.textContent = "No dumbbells";
    card.append(band, body);
  } else {
    card.append(media, body);
  }
  return card;
}

function createChoice(label, selected, dataset) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "choice" + (selected ? " is-selected" : "");
  button.textContent = label;
  Object.keys(dataset).forEach((key) => {
    button.dataset[key] = dataset[key];
  });
  return button;
}

function createRestPanel(day) {
  const exercise = day.exercises[0];
  const panel = document.createElement("section");
  panel.className = "rest-panel" + (progress[exercise.id] ? " is-complete" : "");
  panel.dataset.id = exercise.id;

  const kicker = document.createElement("p");
  kicker.className = "rest-kicker";
  kicker.textContent = "Rest day";

  const title = document.createElement("h3");
  title.textContent = day.restTitle;

  const copy = document.createElement("p");
  copy.className = "rest-copy";
  copy.textContent = day.restCopy;

  const points = document.createElement("ul");
  points.className = "rest-points";
  ["No dumbbells and no strength work.", "Gentle walking is optional.", "Light mobility is optional."].forEach((text) => {
    const item = document.createElement("li");
    item.textContent = text;
    points.append(item);
  });

  const check = document.createElement("label");
  check.className = "check";
  const input = document.createElement("input");
  input.type = "checkbox";
  input.checked = Boolean(progress[exercise.id]);
  input.setAttribute("aria-label", "Mark " + day.name + " rest complete");
  const box = document.createElement("span");
  box.className = "check-box";
  box.setAttribute("aria-hidden", "true");
  const checkLabel = document.createElement("span");
  checkLabel.className = "check-label";
  checkLabel.textContent = "Rest taken";
  check.append(input, box, checkLabel);

  panel.append(kicker, title, copy, points, check);
  return panel;
}

function createCardioChooser() {
  const panel = document.createElement("section");
  panel.className = "cardio-chooser";

  const title = document.createElement("h3");
  title.textContent = "Choose your cardio.";

  const copy = document.createElement("p");
  copy.className = "rest-copy";
  copy.textContent = "Sunday is cardio only. Pick one activity and a comfortable time. No dumbbell exercises.";

  const activityLabel = document.createElement("p");
  activityLabel.className = "chooser-label";
  activityLabel.textContent = "Activity";
  const activities = document.createElement("div");
  activities.className = "choice-row";
  activities.setAttribute("role", "group");
  activities.setAttribute("aria-label", "Cardio activity");
  CARDIO_OPTIONS.forEach((option) => {
    activities.append(createChoice(option.name, option.id === cardio.activity, { cardioActivity: option.id }));
  });

  const durationLabel = document.createElement("p");
  durationLabel.className = "chooser-label";
  durationLabel.textContent = "Duration";
  const durations = document.createElement("div");
  durations.className = "choice-row";
  durations.setAttribute("role", "group");
  durations.setAttribute("aria-label", "Cardio duration");
  CARDIO_DURATIONS.forEach((minutes) => {
    durations.append(createChoice(minutes + " min", minutes === cardio.duration, { cardioDuration: minutes }));
  });

  panel.append(title, copy, activityLabel, activities, durationLabel, durations);
  return panel;
}

function renderLibrary() {
  LIBRARY.forEach((group) => {
    const heading = document.createElement("h3");
    heading.className = "library-heading";
    heading.textContent = group.name;
    dom.grid.append(heading);
    group.keys.forEach((key, index) => {
      dom.grid.append(createCard(plan(key), index, false));
    });
  });
}

function renderSession() {
  dom.grid.replaceChildren();
  dom.resetBtn.hidden = isLibrary();

  if (isLibrary()) {
    dom.sessionTitle.textContent = "Exercise library";
    renderLibrary();
    return;
  }

  const day = getDay(currentDayId);
  dom.sessionTitle.textContent = day.name;

  if (day.kind === "rest") {
    dom.grid.append(createRestPanel(day));
    return;
  }

  if (day.kind === "cardio") {
    applyCardio(day);
    dom.grid.append(createCardioChooser());
  }

  day.exercises.forEach((exercise, index) => {
    dom.grid.append(createCard(exercise, index));
  });
}

function renderWeekBars() {
  dom.weekBars.replaceChildren();
  WEEK.forEach((day, index) => {
    const count = dayCompletion(day);
    const pct = count.total ? (count.done / count.total) * 100 : 0;
    const col = document.createElement("div");
    col.className = "week-col" + (day.id === currentDayId ? " is-current" : "");

    const bar = document.createElement("span");
    bar.className = "week-bar";
    const fill = document.createElement("span");
    fill.style.width = pct + "%";
    bar.append(fill);

    const letter = document.createElement("span");
    letter.className = "week-letter";
    letter.textContent = DAY_LETTERS[index];

    col.append(bar, letter);
    dom.weekBars.append(col);
  });
}

function updateMeters() {
  const week = weekCompletion();
  dom.metricWeek.textContent = String(week.done);
  dom.metricWeekTotal.textContent = "/" + week.total;

  if (isLibrary()) {
    dom.metricDay.textContent = "Library";
    dom.metricCategory.textContent = "All six groups";
    dom.metricExercises.textContent = "24";
    dom.metricSets.textContent = "—";
    dom.sessionCount.textContent = "Reference only";
    dom.dayFill.style.width = "0%";
  } else {
    const day = getDay(currentDayId);
    const daily = dayCompletion(day);
    const sets = prescribedSets(day);
    dom.metricDay.textContent = day.name;
    dom.metricCategory.textContent = day.category;
    dom.metricExercises.textContent = day.kind === "rest" ? "Rest" : String(daily.total);
    dom.metricSets.textContent = sets > 0 ? String(sets) : "—";
    dom.sessionCount.textContent = day.kind === "rest"
      ? (daily.done ? "Rest taken" : "Not marked")
      : daily.done + "/" + daily.total + " completed";
    dom.dayFill.style.width = (daily.total ? (daily.done / daily.total) * 100 : 0) + "%";
  }
  dom.weekBars.setAttribute(
    "aria-label",
    "Weekly progress, " + week.done + " of " + week.total + " exercises completed"
  );
  renderWeekBars();
}

function clearResetConfirm() {
  if (resetTimer) {
    clearTimeout(resetTimer);
    resetTimer = null;
  }
  dom.resetBtn.classList.remove("is-confirm");
  dom.resetBtn.textContent = "Reset day";
}

function setActiveDay(dayId) {
  currentDayId = dayId;
  dom.tabs.forEach((tab) => {
    const active = tab.dataset.day === dayId;
    tab.classList.toggle("is-active", active);
    if (active) {
      tab.setAttribute("aria-current", "true");
      const nav = dom.dayNav;
      const target = tab.offsetLeft - (nav.clientWidth - tab.clientWidth) / 2;
      nav.scrollTo({ left: Math.max(0, target), behavior: "smooth" });
    } else {
      tab.removeAttribute("aria-current");
    }
  });
  clearResetConfirm();
  renderSession();
  updateMeters();
}

/* ------------------------------------------------------------------ */
/* Image preview                                                       */
/* ------------------------------------------------------------------ */

function openPreview(src, name) {
  if (!src) return;
  lastFocus = document.activeElement;
  dom.lightboxImg.alt = "Larger diagram for " + name;
  dom.lightboxImg.src = src;
  dom.lightboxCaption.textContent = name;
  dom.lightbox.hidden = false;
  document.body.classList.add("is-locked");
  dom.lightboxClose.focus();
}

function closePreview() {
  if (dom.lightbox.hidden) return;
  dom.lightbox.hidden = true;
  document.body.classList.remove("is-locked");
  if (lastFocus && typeof lastFocus.focus === "function") {
    lastFocus.focus();
  }
}

/* ------------------------------------------------------------------ */
/* Events                                                              */
/* ------------------------------------------------------------------ */

function bindEvents() {
  dom.tabs.forEach((tab) => {
    tab.addEventListener("click", () => {
      setActiveDay(tab.dataset.day);
    });
  });

  dom.grid.addEventListener("change", (event) => {
    const input = event.target;
    if (!(input instanceof HTMLInputElement) || input.type !== "checkbox") return;
    const card = input.closest("[data-id]");
    if (!card) return;
    const id = card.dataset.id;
    if (input.checked) progress[id] = true;
    else delete progress[id];
    card.classList.toggle("is-complete", input.checked);
    saveProgress();
    clearResetConfirm();
    updateMeters();
  });

  dom.grid.addEventListener("click", (event) => {
    const activity = event.target.closest("[data-cardio-activity]");
    const duration = event.target.closest("[data-cardio-duration]");
    if (activity || duration) {
      if (activity) cardio.activity = activity.dataset.cardioActivity;
      if (duration) cardio.duration = duration.dataset.cardioDuration;
      saveCardio();
      renderSession();
      updateMeters();
      return;
    }
    const media = event.target.closest(".card-media");
    if (!media || media.classList.contains("is-missing") || media.disabled) return;
    openPreview(media.dataset.src, media.dataset.name);
  });

  dom.resetBtn.addEventListener("click", () => {
    if (isLibrary()) return;
    const day = getDay(currentDayId);
    if (dayCompletion(day).done === 0) return;
    if (!dom.resetBtn.classList.contains("is-confirm")) {
      dom.resetBtn.classList.add("is-confirm");
      dom.resetBtn.textContent = "Confirm reset";
      resetTimer = window.setTimeout(clearResetConfirm, 3200);
      return;
    }
    day.exercises.forEach((exercise) => {
      delete progress[exercise.id];
    });
    saveProgress();
    clearResetConfirm();
    renderSession();
    updateMeters();
  });

  dom.lightbox.addEventListener("click", (event) => {
    if (!event.target.closest(".lightbox-dialog")) closePreview();
  });

  document.addEventListener("keydown", (event) => {
    if (dom.lightbox.hidden) return;
    if (event.key === "Escape") closePreview();
    if (event.key === "Tab") {
      event.preventDefault();
      dom.lightboxClose.focus();
    }
  });
}

/* The site opens on Monday. The Android widget opens today's session with a hash, for example #fri. */
function requestedDayId() {
  const requested = window.location.hash.replace("#", "").toLowerCase();
  const match = WEEK.find((day) => day.id === requested);
  return match ? match.id : "mon";
}

function init() {
  assignIds();
  progress = loadProgress();
  bindEvents();
  setActiveDay(requestedDayId());
}

init();
