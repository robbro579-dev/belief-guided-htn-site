const tasks = [
  {
    key: "simple", category: "Simple", title: "Clear the coffee table",
    goal: "Take a used cup from the coffee table to the kitchen drainboard.",
    htn: "The robot grasps the cup, carries it to the kitchen, and places it on the drainboard.",
    bdyn: "The robot follows the same pickup and delivery sequence and verifies the final placement.",
    htnPassed: true
  },
  {
    key: "complex", category: "Complex", title: "Set a breakfast place",
    goal: "Clear the used bowl, then set out the clean plate, juice, and cloth napkin.",
    htn: "After clearing the bowl, the robot places the plate, juice, and napkin in fixed method order.",
    bdyn: "After clearing the bowl, the planner schedules juice, napkin, and plate. All four placements are verified.",
    htnPassed: true
  },
  {
    key: "broken", category: "Broken", title: "Recover from a washer jam",
    goal: "Stow the towel after the washer door jams during delivery.",
    htn: "The washer rejects placement. The fixed plan halts while the robot still holds the towel.",
    bdyn: "Tier 2 replaces the placement subtask. The robot carries the same towel to the open hamper and releases it.",
    htnPassed: false
  },
  {
    key: "partial", category: "Partially observable", title: "Find the missing keys",
    goal: "Find the keys in an unknown storage location and return them to the entry tray.",
    htn: "The entry drawer contains mail and a notepad. The fixed source binding fails, and the keys remain undelivered.",
    bdyn: "Tier 1 revises the location belief. The robot searches the media cabinet and returns the keys to the tray.",
    htnPassed: false
  }
];

function node(tag, className, contents) {
  const element = document.createElement(tag);
  if (className) element.className = className;
  if (contents !== undefined) element.textContent = contents;
  return element;
}

function status(passed) {
  return node("span", "status " + (passed ? "status-success" : "status-failure"),
    passed ? "Goal reached" : "Goal unmet");
}

function videoCard(task, method) {
  const baseline = method === "htn";
  const name = baseline ? "Fixed-plan HTN" : "BDyn-HTN";
  const file = `media/${task.key}-${method}`;
  const card = node("article", "video-card");
  const top = node("div", "video-title");
  top.append(node("h4", "", name), status(baseline ? task.htnPassed : task.bdynPassed ?? true));

  const video = node("video");
  video.controls = true;
  video.preload = "none";
  video.playsInline = true;
  video.poster = file + ".jpg";
  video.setAttribute("aria-label", `${task.title} using ${name}`);
  const source = node("source");
  source.src = file + ".mp4";
  source.type = "video/mp4";
  const captions = node("track");
  captions.kind = "captions";
  captions.label = "Execution captions";
  captions.srclang = "en";
  captions.src = file + ".vtt";
  video.append(source, captions, document.createTextNode("Your browser cannot play this video. Use the download link below."));

  const footer = node("div", "video-caption");
  footer.append(node("p", "", task[method]));
  const download = node("a", "", "Download MP4");
  download.href = source.getAttribute("src");
  download.download = "";
  download.setAttribute("aria-label", `Download ${task.title} using ${name} as MP4`);
  footer.append(download);
  card.append(top, video, footer);
  return card;
}

function renderComparisons(tasks, tabSelector, panelSelector) {
  const tablist = document.querySelector(tabSelector);
  const panelList = document.querySelector(panelSelector);
  const tabs = [];
  const panels = [];

  function activate(index, focus = false) {
    tabs.forEach((tab, position) => {
      const current = position === index;
      tab.tabIndex = current ? 0 : -1;
      tab.setAttribute("aria-selected", String(current));
      panels[position].hidden = !current;
      if (!current) panels[position].querySelectorAll("video").forEach(video => video.pause());
    });
    if (focus) tabs[index].focus();
  }

  for (const [index, task] of tasks.entries()) {
    const tab = node("button", "", task.category);
    tab.type = "button";
    tab.id = `tab-${task.key}`;
    tab.setAttribute("role", "tab");
    tab.setAttribute("aria-controls", `panel-${task.key}`);
    tab.addEventListener("click", () => activate(index));
    tabs.push(tab);
    tablist.append(tab);

    const panel = node("section", "scenario-panel");
    panel.id = `panel-${task.key}`;
    panel.setAttribute("role", "tabpanel");
    panel.setAttribute("aria-labelledby", tab.id);
    panel.tabIndex = 0;

    const intro = node("div", "panel-intro");
    const details = node("div");
    details.append(node("h3", "", task.title), node("p", "", task.goal));
    const control = node("button", "button button-secondary", "Play both");
    control.type = "button";
    intro.append(details, control);

    const grid = node("div", "video-grid");
    grid.append(videoCard(task, "htn"), videoCard(task, "bdyn"));
    const videos = Array.from(grid.querySelectorAll("video"));
    const live = node("p", "playback-status");
    live.setAttribute("role", "status");
    function refreshControl() {
      control.textContent = videos.some(video => !video.paused && !video.ended) ? "Pause both" : "Play both";
    }
    for (const video of videos) {
      for (const event of ["play", "pause", "ended"]) video.addEventListener(event, refreshControl);
    }
    control.addEventListener("click", async () => {
      live.textContent = "";
      if (videos.some(video => !video.paused && !video.ended)) {
        videos.forEach(video => video.pause());
        return;
      }
      const result = await Promise.allSettled(videos.map(video => video.play()));
      if (result.some(item => item.status === "rejected")) {
        live.textContent = "A video could not start. Try its player or download the MP4.";
      }
    });
    panel.append(intro, grid, live);
    panels.push(panel);
    panelList.append(panel);
  }

  tablist.addEventListener("keydown", event => {
    if (!tabs.includes(event.target)) return;
    const index = tabs.indexOf(event.target);
    const next = {
      ArrowRight: (index + 1) % tabs.length,
      ArrowLeft: (index - 1 + tabs.length) % tabs.length,
      Home: 0,
      End: tabs.length - 1
    }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    activate(next, true);
  });

  const requestedTab = tasks.findIndex(task => location.hash === "#panel-" + task.key);
  activate(Math.max(0, requestedTab));
}

renderComparisons(tasks, "#scenario-tabs", "#scenario-panels");
renderComparisons(window.alfworldTasks, "#alfworld-tabs", "#alfworld-panels");

function renderTable(data, outcomes = false) {
  const scroller = node("div", "table-scroll");
  scroller.tabIndex = 0;
  scroller.setAttribute("role", "region");
  scroller.setAttribute("aria-label", data.title + " table");

  const table = node("table");
  table.append(node("caption", "sr-only", data.title));
  const headers = table.createTHead().insertRow();
  for (const label of data.columns) {
    const cell = node("th", "", label);
    cell.scope = "col";
    headers.append(cell);
  }
  const body = table.createTBody();
  for (const row of data.rows) {
    const tr = body.insertRow();
    row.forEach((value, index) => {
      if (index === 0) {
        const heading = node("th", "", value);
        heading.scope = "row";
        tr.append(heading);
      } else {
        const cell = tr.insertCell();
        if (outcomes) cell.append(status(/^(success|goal reached)$/i.test(value)));
        else cell.textContent = value;
      }
    });
  }
  scroller.append(table);
  return scroller;
}

function downloadCsv(data) {
  const rows = [data.columns, ...data.rows];
  const contents = rows.map(row => row.map(value => '"' + String(value).replaceAll('"', '""') + '"').join(",")).join("\r\n");
  const link = node("a", "export", "Download CSV");
  link.href = "data:text/csv;charset=utf-8," + encodeURIComponent(contents);
  link.download = data.id + ".csv";
  link.setAttribute("aria-label", "Download " + data.title + " as CSV");
  return link;
}

const benchmarkList = document.querySelector("#benchmark-tables");
const descriptions = [
  ["2a", "IPC results by domain (total-order)", ["ipc-domains-total"]],
  ["2b", "IPC results by domain (partial-order)", ["ipc-domains-partial"]],
  ["3", "IPC results by application area", ["ipc-groups"]],
  ["4", "VirtualHome with full observability", ["virtualhome"]],
  ["5", "Partial observability and multi-room scheduling", ["hidden-objects", "localization", "multi-room"]],
  ["6", "Single execution disruptions", ["disruptions"]]
];
const tableById = new Map(window.paperTables.map(table => [table.id, table]));
document.querySelector("#demo-table").append(renderTable(tableById.get("demo-outcomes"), true));
const domains = tableById.get("ipc-domains");
for (const order of ["Total", "Partial"]) {
  const id = `ipc-domains-${order.toLowerCase()}`;
  tableById.set(id, {
    ...domains,
    id,
    title: `IPC results by domain (${order.toLowerCase()}-order)`,
    rows: domains.rows.filter(row => row[1] === order),
  });
}
for (const [number, title, ids] of descriptions) {
  const card = node("details", "result-card");
  card.id = ids[0];
  const heading = node("summary", "", `Table ${number} · ${title}`);
  const body = node("div", "result-body");
  for (const id of ids) {
    const table = tableById.get(id);
    if (ids.length > 1) body.append(node("h4", "", table.title));
    body.append(renderTable(table), downloadCsv(table));
  }
  card.append(heading, body);
  benchmarkList.append(card);
}

const alfTasks = window.alfworldTasks;
const alfScores = document.querySelector("#alf-scores");
for (const [method, field] of [["Fixed-plan HTN", "htnPassed"], ["BDyn-HTN", "bdynPassed"]]) {
  const score = node("div");
  score.append(node("strong", "", `${alfTasks.filter(task => task[field]).length}/${alfTasks.length}`),
    node("span", "", method));
  alfScores.append(score);
}
document.querySelector("#alf-table").append(renderTable({
  title: "ALFWorld-style demonstration outcomes",
  columns: ["Task", "Fixed-plan HTN", "BDyn-HTN"],
  rows: alfTasks.map(task => [task.category, task.htnPassed ? "Success" : "Failure",
    task.bdynPassed ? "Success" : "Failure"]),
}, true));
