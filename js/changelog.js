// Changelog dialog, filled from CHANGELOG (data/changelog.js). A dot on the button marks an
// entry newer than the last one a returning visitor opened; first visits start with none.
(() => {
  const SEEN_KEY = "silksong-changelog-seen";
  const dialog = document.getElementById("changelog");
  const body = document.getElementById("changelogBody");
  const button = document.getElementById("changelogButton");
  const dot = document.getElementById("changelogDot");
  const latest = CHANGELOG.length ? CHANGELOG[0].date : "";

  function read(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      return null;
    }
  }

  function markSeen() {
    try {
      localStorage.setItem(SEEN_KEY, latest);
    } catch (e) {}
    dot.hidden = true;
  }

  function formatDate(date) {
    return new Date(date + "T00:00:00").toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
  }

  function fill() {
    for (const entry of CHANGELOG) {
      const section = document.createElement("section");
      const head = document.createElement("h3");
      const time = document.createElement("time");
      time.dateTime = entry.date;
      time.textContent = formatDate(entry.date);
      head.append(time, document.createTextNode(entry.title));
      const list = document.createElement("ul");
      for (const item of entry.items) {
        const li = document.createElement("li");
        li.textContent = item;
        list.append(li);
      }
      section.append(head, list);
      body.append(section);
    }
  }

  const seen = read(SEEN_KEY);
  if (seen == null && read(KEY) == null)
    markSeen();
  else
    dot.hidden = !latest || (seen || "") >= latest;

  button.addEventListener("click", () => {
    if (!body.childElementCount)
      fill();
    dialog.showModal();
    markSeen();
  });
  document.getElementById("changelogClose").addEventListener("click", () => dialog.close());
  dialog.addEventListener("click", ev => {
    if (ev.target === dialog)
      dialog.close();
  });
})();
