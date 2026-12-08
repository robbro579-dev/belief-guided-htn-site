(() => {
  const architecture = document.querySelector("#architecture");
  const nodes = {
    decompose: ["HTN decomposition", "Expand the task goal into subtasks using the domain’s HTN methods."],
    schedule: ["Dynamic A*", "Rank candidate decompositions by cost and location plausibility. Evidence conflict can reduce the cost of inspecting nearby candidates."],
    execute: ["Execute", "Run the next primitive action, observe what happened, and report the outcome."],
    outcome: ["Execution outcome", "Advance after success. Belief-ShopFixer sends a failed search to Tier 1 and a failed precondition to Tier 2."],
    advance: ["Advance plan", "Keep the current plan and execute its next primitive action."],
    tier1: ["Tier 1 · Rebind", "Treat a missing target as negative evidence. Update the source belief and rebind the source while preserving the task tree."],
    belief: ["Dempster–Shafer tracker", "Initialize location beliefs from priors and combine them with new evidence. Send location plausibility and conflict to Dynamic A*."],
    tier2: ["Tier 2 · Repair", "Trace the failed precondition to the lowest repairable subtree. Replan that subtree while preserving unaffected branches."],
  };
  const prefix = ["decompose", "schedule", "execute", "outcome"];
  const routes = {
    success: [...prefix, "advance", "execute"],
    missing: [...prefix, "tier1", "belief", "schedule", "execute"],
    blocked: [...prefix, "tier2", "schedule", "execute"],
  };

  const options = [...architecture.querySelectorAll("[data-flow]")];
  const steps = [...architecture.querySelectorAll("[data-node]")];
  const playButton = architecture.querySelector("[data-play]");
  const nextButton = architecture.querySelector("[data-next]");
  const title = architecture.querySelector("[data-step-title]");
  const detail = architecture.querySelector("[data-step-detail]");
  let route = "success";
  let position = 0;
  let timer = null;

  function showStep() {
    const path = routes[route];
    const current = path[position];
    const visited = path.slice(0, position);
    architecture.dataset.path = route;
    for (const option of options) {
      option.setAttribute("aria-pressed", String(option.dataset.flow === route));
    }
    for (const step of steps) {
      const active = step.dataset.node === current;
      step.classList.toggle("is-current", active);
      step.classList.toggle("is-visited", visited.includes(step.dataset.node));
      step.setAttribute("aria-pressed", String(active));
    }
    [title.textContent, detail.textContent] = nodes[current];
    playButton.textContent = timer === null ? "Play flow" : "Pause flow";
    nextButton.textContent = position === path.length - 1 ? "Restart flow" : "Next step";
  }

  function stop() {
    if (timer !== null) window.clearInterval(timer);
    timer = null;
  }

  for (const option of options) {
    option.addEventListener("click", () => {
      stop();
      route = option.dataset.flow;
      position = 0;
      showStep();
    });
  }

  for (const step of steps) {
    step.addEventListener("click", () => {
      stop();
      const target = step.dataset.node;
      if (!routes[route].includes(target)) {
        route = Object.keys(routes).find(key => routes[key].includes(target));
      }
      position = routes[route].indexOf(target);
      showStep();
    });
  }

  nextButton.addEventListener("click", () => {
    stop();
    position = (position + 1) % routes[route].length;
    showStep();
  });

  playButton.addEventListener("click", () => {
    if (timer !== null) {
      stop();
      showStep();
      return;
    }
    if (position === routes[route].length - 1) position = 0;
    timer = window.setInterval(() => {
      position += 1;
      if (position === routes[route].length - 1) stop();
      showStep();
    }, 1350);
    showStep();
  });

  showStep();
})();
