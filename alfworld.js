window.alfworldTasks = [
  {
    key: "alf-simple", category: "Simple", title: "Deliver a mug",
    goal: "Move the mug from the dining table to the staging counter.",
    htn: "The fixed plan picks up the mug and places it on the counter.",
    bdyn: "The robot delivers the mug to the same counter.",
    htnPassed: true, bdynPassed: true
  },
  {
    key: "alf-complex", category: "Complex", title: "Wash and serve a plate",
    goal: "Clean the plate at the washing station and serve it on the dining table.",
    htn: "The washing station is occupied. The fixed plan stops.",
    bdyn: "The adaptive schedule clears the washing station before cleaning and serving the plate.",
    htnPassed: false, bdynPassed: true
  },
  {
    key: "alf-broken", category: "Broken", title: "Heat and serve an apple",
    goal: "Heat the apple and place it on the dining table.",
    htn: "The first microwave is offline, so the fixed plan cannot heat the apple.",
    bdyn: "Causal repair replaces the heating phase with a working microwave and completes delivery.",
    htnPassed: false, bdynPassed: true
  },
  {
    key: "alf-partial", category: "Partially observable", title: "Find and deliver a keychain",
    goal: "Locate the hidden keychain and place it on the dining table.",
    htn: "The inspected drawer does not contain the keychain. The fixed source binding fails.",
    bdyn: "The belief update redirects the search to another drawer. The robot finds and delivers the keychain.",
    htnPassed: false, bdynPassed: true
  }
];
