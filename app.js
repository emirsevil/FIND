const players = [
  { id: "maya", name: "Maya Chen", initials: "MC", color: "avatar-rose", distance: "0.8 mi away", rating: "3.5 NTRP", bio: "Always up for a rally. Big fan of early morning sets.", tags: ["Singles", "Weekends"] },
  { id: "leo", name: "Leo Martinez", initials: "LM", color: "avatar-blue", distance: "1.2 mi away", rating: "4.0 NTRP", bio: "Competitive but friendly. Looking to get more matches in.", tags: ["Singles", "Doubles"] },
  { id: "ava", name: "Ava Williams", initials: "AW", color: "avatar-gold", distance: "1.6 mi away", rating: "3.0 NTRP", bio: "Getting back into tennis after a few years away.", tags: ["Casual", "Weekends"] },
  { id: "noah", name: "Noah Kim", initials: "NK", color: "avatar-purple", distance: "2.1 mi away", rating: "3.5 NTRP", bio: "Down for doubles, drills, or a relaxed hit after work.", tags: ["Doubles", "Evenings"] },
  { id: "ella", name: "Ella Brooks", initials: "EB", color: "avatar-teal", distance: "2.4 mi away", rating: "4.0 NTRP", bio: "Former junior player. I love a good long rally.", tags: ["Singles", "Mornings"] },
  { id: "oliver", name: "Oliver Reed", initials: "OR", color: "avatar-rose", distance: "3.0 mi away", rating: "3.0 NTRP", bio: "Beginner-friendly games and plenty of good vibes.", tags: ["Casual", "Doubles"] }
];

function dateForNextWeekday(weekday) {
  const date = new Date();
  date.setHours(12, 0, 0, 0);
  date.setDate(date.getDate() + ((weekday - date.getDay() + 7) % 7 || 7));
  return date;
}

function localDateValue(date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function eventDateLabel(date, time) {
  const gameDate = new Date(`${date}T${time}`);
  return `${gameDate.toLocaleDateString("en", { weekday: "short", month: "short", day: "numeric" })} · ${gameDate.toLocaleTimeString("en", { hour: "numeric", minute: "2-digit" })}`;
}

const conversations = [
  { id: "maya", name: "Maya Chen", initials: "MC", color: "avatar-rose", messages: [{ text: "Hey! Want to hit at McCarren this weekend?", mine: false, time: "10:42 AM" }, { text: "That sounds great! Saturday morning works for me.", mine: true, time: "10:48 AM" }, { text: "Perfect, how about 9:30?", mine: false, time: "10:51 AM" }] },
  { id: "leo", name: "Leo Martinez", initials: "LM", color: "avatar-blue", messages: [{ text: "I saw you’re looking for a 3.5 match. I’m free Thursday!", mine: false, time: "Yesterday" }, { text: "Thursday after 6 works. Let’s find a court.", mine: true, time: "Yesterday" }] },
  { id: "ava", name: "Ava Williams", initials: "AW", color: "avatar-gold", messages: [{ text: "Thanks for joining the Sunday group!", mine: false, time: "Mon" }] }
];

const events = [
  { id: "saturday-doubles", title: "Saturday doubles at McCarren", date: localDateValue(dateForNextWeekday(6)), startTime: "09:00", place: "McCarren Park Courts", level: "All levels", attendees: 3, capacity: 4, joined: false, host: "Maya Chen" },
  { id: "sunset-social", title: "Sunset social hit", date: localDateValue(dateForNextWeekday(0)), startTime: "17:30", place: "Fort Greene Park", level: "Beginner friendly", attendees: 5, capacity: 8, joined: true, host: "Jordan Davis" }
];
const matches = [
  { name: "Maya Chen", initials: "MC", color: "avatar-rose", type: "Singles · 3.5 NTRP", date: eventDateLabel(localDateValue(dateForNextWeekday(6)), "09:30"), place: "McCarren Park Courts", status: "Confirmed" },
  { name: "Leo Martinez", initials: "LM", color: "avatar-blue", type: "Singles · 4.0 NTRP", date: eventDateLabel(localDateValue(dateForNextWeekday(4)), "18:00"), place: "Fort Greene Park", status: "Needs a court" }
];

let activeView = "discover";
let selectedConversation = "maya";
let searchTerm = "";
let selectedLevel = "Any level";

const content = document.querySelector("#app-content");
const modalRoot = document.querySelector("#modal-root");

function node(tag, className, text) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (text !== undefined) element.textContent = text;
  return element;
}

function button(text, className, action, label) {
  const element = node("button", className, text);
  element.type = "button";
  if (label) element.setAttribute("aria-label", label);
  if (action) element.addEventListener("click", action);
  return element;
}

function setView(view) {
  activeView = view;
  document.querySelectorAll(".nav-item").forEach((item) => item.classList.toggle("active", item.dataset.view === view));
  render();
}

function render() {
  content.replaceChildren();
  if (activeView === "discover") renderDiscover();
  if (activeView === "matches") renderMatches();
  if (activeView === "messages") renderMessages();
}

function renderDiscover() {
  const welcome = node("section", "welcome-row");
  const welcomeCopy = node("div");
  welcomeCopy.append(node("div", "eyebrow", new Date().toLocaleDateString("en", { weekday: "long", month: "long", day: "numeric", year: "numeric" }).toUpperCase()), node("h1", "", "Find your next match, Jordan"), node("p", "welcome-subtitle", "Your neighborhood is full of people ready to play."));
  welcome.append(welcomeCopy, button("+  Create an event", "button-primary", openEventModal));
  content.append(welcome);

  const hero = node("section", "hero");
  const heroCopy = node("div", "hero-copy");
  heroCopy.append(node("div", "hero-kicker", "YOUR COURT, YOUR COMMUNITY"), node("h2", "", "A great match is closer than you think."), node("p", "", "Meet your people. Find your game. Get out and play."));
  heroCopy.append(button("Explore players  →", "button-primary", () => document.querySelector("#player-search").focus()));
  hero.append(heroCopy, node("div", "hero-art"), node("div", "hero-ball", ""));
  content.append(hero);

  const heading = node("div", "section-heading");
  const headingCopy = node("div");
  headingCopy.append(node("h2", "", "Players near you"), node("p", "", "People around Brooklyn looking for a game"));
  heading.append(headingCopy, button("See all players  →", "text-button", () => document.querySelector("#player-search").focus()));
  content.append(heading);

  const filters = node("div", "filters");
  const search = node("label", "search-field");
  search.setAttribute("aria-label", "Search players");
  search.append(node("span", "", "⌕"));
  const searchInput = node("input");
  searchInput.id = "player-search";
  searchInput.type = "search";
  searchInput.placeholder = "Search by name or playing style";
  searchInput.value = searchTerm;
  searchInput.addEventListener("input", () => { searchTerm = searchInput.value; renderPlayers(); });
  search.append(searchInput);
  const levelSelect = node("select", "filter-select");
  levelSelect.setAttribute("aria-label", "Filter by skill level");
  ["Any level", "3.0 NTRP", "3.5 NTRP", "4.0 NTRP"].forEach((level) => {
    const option = node("option", "", level);
    option.value = level;
    levelSelect.append(option);
  });
  levelSelect.value = selectedLevel;
  levelSelect.addEventListener("change", () => { selectedLevel = levelSelect.value; renderPlayers(); });
  filters.append(search, levelSelect);
  content.append(filters);

  const playerResults = node("div");
  playerResults.id = "player-results";
  content.append(playerResults);
  renderPlayers();

  const eventsHeading = node("div", "section-heading");
  const eventsHeadingCopy = node("div");
  eventsHeadingCopy.append(node("h2", "", "Coming up near you"), node("p", "", "Jump into a game or organize your own"));
  eventsHeading.append(eventsHeadingCopy, button("View matches  →", "text-button", () => setView("matches")));
  content.append(eventsHeading);
  const eventGrid = node("div", "event-grid");
  events.slice(0, 2).forEach((event) => eventGrid.append(createEventCard(event)));
  content.append(eventGrid);
}

function renderPlayers() {
  const results = document.querySelector("#player-results");
  if (!results) return;
  const query = searchTerm.trim().toLowerCase();
  const filtered = players.filter((player) => {
    const matchesText = `${player.name} ${player.bio} ${player.tags.join(" ")}`.toLowerCase().includes(query);
    return matchesText && (selectedLevel === "Any level" || player.rating === selectedLevel);
  });
  results.replaceChildren();
  if (!filtered.length) {
    results.append(node("div", "empty-state", "No players match those filters yet. Try a different name or skill level."));
    return;
  }
  const grid = node("div", "player-grid");
  filtered.forEach((player) => {
    const card = node("article", "player-card");
    const top = node("div", "player-top");
    top.append(node("span", `avatar player-avatar ${player.color}`, player.initials));
    const details = node("div");
    details.append(node("div", "player-name", player.name), node("div", "player-distance", player.distance));
    top.append(details, node("span", "rating-badge", player.rating));
    card.append(top, node("p", "player-bio", player.bio));
    const tags = node("div", "player-tags");
    player.tags.forEach((tag) => tags.append(node("span", "tag", tag)));
    card.append(tags, button("Say hello", "button-secondary", () => startConversation(player)));
    grid.append(card);
  });
  results.append(grid);
}

function createEventCard(event) {
  const card = node("article", "event-card");
  const date = node("div", "date-tile");
  const eventDate = new Date(`${event.date}T12:00:00`);
  date.append(node("strong", "", String(eventDate.getDate()).padStart(2, "0")), node("span", "", eventDate.toLocaleString("en", { month: "short" }).toUpperCase()));
  const info = node("div", "event-info");
  info.append(node("h3", "event-title", event.title), node("p", "event-meta", `${eventDateLabel(event.date, event.startTime)} · ${event.place}`), node("p", "event-meta", event.level));
  const footer = node("div", "event-footer");
  footer.append(node("span", "attendees", `${event.attendees}/${event.capacity} players`));
  const joinButton = button(event.joined ? "Going ✓" : "Join game", event.joined ? "button-secondary" : "button-primary", () => {
    event.joined = !event.joined;
    event.attendees += event.joined ? 1 : -1;
    render();
    showToast(event.joined ? "You’re in! See you on court." : "You left the event.");
  });
  joinButton.disabled = !event.joined && event.attendees >= event.capacity;
  if (joinButton.disabled) joinButton.textContent = "Full";
  footer.append(joinButton);
  info.append(footer);
  card.append(date, info);
  return card;
}

function renderMatches() {
  const toolbar = node("div", "page-toolbar");
  const copy = node("div");
  copy.append(node("div", "eyebrow", "YOUR TENNIS CALENDAR"), node("h1", "", "Matches & events"));
  toolbar.append(copy, button("+  Create an event", "button-primary", openEventModal));
  content.append(toolbar);

  const upcomingTitle = node("div", "section-heading");
  const upcomingCopy = node("div");
  upcomingCopy.append(node("h2", "", "Upcoming matches"), node("p", "", "Your next chances to get on court"));
  upcomingTitle.append(upcomingCopy);
  content.append(upcomingTitle);
  const matchList = node("div", "matches-list");
  matches.forEach((match) => {
    const card = node("article", "match-card");
    card.append(node("div", "match-symbol", "⌁"));
    const matchCopy = node("div", "match-copy");
    matchCopy.append(node("strong", "", `${match.name} · ${match.type}`), node("p", "", `${match.date} · ${match.place}`));
    card.append(matchCopy, node("span", "match-status", match.status), button("Message", "button-secondary", () => {
      const person = players.find((player) => player.name === match.name);
      if (person) startConversation(person);
    }));
    matchList.append(card);
  });
  content.append(matchList);

  const eventsHeading = node("div", "section-heading");
  const eventsCopy = node("div");
  eventsCopy.append(node("h2", "", "Group games"), node("p", "", "Meet more players around your neighborhood"));
  eventsHeading.append(eventsCopy);
  content.append(eventsHeading);
  const eventGrid = node("div", "event-grid");
  events.forEach((event) => eventGrid.append(createEventCard(event)));
  content.append(eventGrid);
}

function renderMessages() {
  const toolbar = node("div", "page-toolbar");
  const copy = node("div");
  copy.append(node("div", "eyebrow", "MAKE A PLAN, FIND A COURT"), node("h1", "", "Messages"));
  toolbar.append(copy);
  content.append(toolbar);
  const layout = node("section", "message-layout");
  const list = node("div", "conversation-list");
  list.append(node("div", "conversation-heading", "Messages"));
  conversations.forEach((conversation) => {
    const item = button("", `conversation-item ${selectedConversation === conversation.id ? "selected" : ""}`, () => {
      selectedConversation = conversation.id;
      render();
    }, `Open conversation with ${conversation.name}`);
    item.append(node("span", `avatar ${conversation.color}`, conversation.initials));
    const lastMessage = conversation.messages.at(-1);
    const copy = node("span", "conversation-copy");
    copy.append(node("strong", "", conversation.name), node("small", "", lastMessage.text));
    item.append(copy);
    if (conversation.id === "maya") item.append(node("span", "unread-dot"));
    list.append(item);
  });
  layout.append(list, createChatPanel());
  content.append(layout);
}

function createChatPanel() {
  const conversation = conversations.find((item) => item.id === selectedConversation) || conversations[0];
  const panel = node("div", "chat-panel");
  const header = node("div", "chat-header");
  header.append(node("span", `avatar ${conversation.color}`, conversation.initials));
  const title = node("div");
  title.append(node("strong", "", conversation.name), node("small", "", "Ready to play · Brooklyn"));
  header.append(title);
  panel.append(header);
  const messages = node("div", "chat-messages");
  messages.append(node("div", "chat-date", "TODAY"));
  conversation.messages.forEach((message) => {
    const bubble = node("div", `message-bubble${message.mine ? " mine" : ""}`, message.text);
    messages.append(bubble, node("div", `message-time${message.mine ? "" : " incoming"}`, message.time));
  });
  panel.append(messages);
  const form = node("form", "message-form");
  const input = node("input", "message-input");
  input.name = "message";
  input.placeholder = `Message ${conversation.name.split(" ")[0]}…`;
  input.setAttribute("aria-label", "Write a message");
  input.required = true;
  const send = node("button", "button-primary", "Send");
  send.type = "submit";
  form.append(input, send);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const message = input.value.trim();
    if (!message) return;
    conversation.messages.push({ text: message, mine: true, time: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }) });
    render();
    const chatMessages = document.querySelector(".chat-messages");
    chatMessages.scrollTop = chatMessages.scrollHeight;
  });
  panel.append(form);
  return panel;
}

function startConversation(player) {
  let conversation = conversations.find((item) => item.id === player.id);
  if (!conversation) {
    conversation = { id: player.id, name: player.name, initials: player.initials, color: player.color, messages: [{ text: "Say hello and make a plan to play!", mine: false, time: "Just now" }] };
    conversations.unshift(conversation);
  }
  selectedConversation = conversation.id;
  setView("messages");
}

function openEventModal() {
  modalRoot.replaceChildren();
  const backdrop = node("div", "modal-backdrop");
  const modal = node("section", "modal");
  modal.setAttribute("role", "dialog");
  modal.setAttribute("aria-modal", "true");
  modal.setAttribute("aria-labelledby", "event-modal-title");
  const header = node("div", "modal-header");
  const title = node("div");
  title.append(node("div", "eyebrow", "BRING YOUR PEOPLE TOGETHER"), node("h2", "", "Create a group game"));
  title.lastChild.id = "event-modal-title";
  header.append(title, button("×", "close-button", () => modalRoot.replaceChildren(), "Close dialog"));
  modal.append(header, node("p", "modal-message", "Set up a court session and invite nearby players to join."));
  const form = node("form");
  const grid = node("div", "form-grid");
  const fields = [
    { label: "Game name", name: "title", placeholder: "e.g. Sunday doubles", type: "text", required: true, full: true, maxLength: 70 },
    { label: "Date", name: "date", type: "date", required: true },
    { label: "Time", name: "time", type: "time", required: true },
    { label: "Court or location", name: "place", placeholder: "e.g. McCarren Park Courts", type: "text", required: true, full: true, maxLength: 90 },
    { label: "Skill level", name: "level", type: "select", options: ["All levels", "Beginner friendly", "3.0–3.5 NTRP", "4.0+ NTRP"] },
    { label: "Players needed", name: "capacity", type: "select", options: ["2", "4", "6", "8"] }
  ];
  fields.forEach((field) => {
    const wrapper = node("div", `form-field${field.full ? " full" : ""}`);
    const label = node("label", "", field.label);
    label.htmlFor = `event-${field.name}`;
    let control;
    if (field.type === "select") {
      control = node("select", "form-control");
      field.options.forEach((value) => {
        const option = node("option", "", value);
        option.value = value;
        control.append(option);
      });
    } else {
      control = node("input", "form-control");
      control.type = field.type;
      if (field.placeholder) control.placeholder = field.placeholder;
      if (field.maxLength) control.maxLength = field.maxLength;
    }
    control.id = `event-${field.name}`;
    control.name = field.name;
    control.required = Boolean(field.required);
    if (field.name === "date") control.min = localDateValue(new Date());
    wrapper.append(label, control);
    grid.append(wrapper);
  });
  const actions = node("div", "modal-actions");
  actions.append(button("Cancel", "button-secondary", () => modalRoot.replaceChildren()));
  const create = node("button", "button-primary", "Create event");
  create.type = "submit";
  actions.append(create);
  form.append(grid, actions);
  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const values = new FormData(form);
    const dateValue = String(values.get("date"));
    const startTime = String(values.get("time"));
    if (new Date(`${dateValue}T${startTime}`) <= new Date()) {
      showToast("Choose a future date and time for your game.");
      return;
    }
    const eventItem = {
      id: `event-${Date.now()}`,
      title: String(values.get("title")).trim(),
      date: dateValue,
      startTime,
      place: String(values.get("place")).trim(),
      level: String(values.get("level")),
      attendees: 1,
      capacity: Number(values.get("capacity")),
      joined: true,
      host: "Jordan Davis"
    };
    events.unshift(eventItem);
    modalRoot.replaceChildren();
    setView("matches");
    showToast("Your game is live. Let’s find your players!");
  });
  modal.append(form);
  backdrop.append(modal);
  backdrop.addEventListener("click", (event) => { if (event.target === backdrop) modalRoot.replaceChildren(); });
  modalRoot.append(backdrop);
  modal.querySelector("input").focus();
}

let toastTimer;
function showToast(message) {
  document.querySelector(".toast")?.remove();
  const toast = node("div", "toast", message);
  toast.setAttribute("role", "status");
  document.body.append(toast);
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.remove(), 2800);
}

document.querySelectorAll("[data-view]").forEach((item) => item.addEventListener("click", () => setView(item.dataset.view)));
render();
