void (async function () {
  // The page this bookmarklet runs on
  const PAGE_URL = "https://www.linkedin.com/mynetwork/invitation-manager/received/";
  const STATUS_ID = "__linkedin-bulk-accept-status"; // marks a run in progress
  const DELAY = 1000; // base wait between accepts (ms)
  const JITTER = 500; // random extra wait so clicks aren't perfectly regular (ms)
  const LOAD_WAIT = 2500; // wait after scrolling for more invitations to load (ms)
  const MAX_IDLE_ROUNDS = 3; // give up after this many scrolls that load nothing new

  // Each invitation is a row like this (classes, images and extra nesting removed).
  // The second block is only there when the request includes a message:
  //
  //   <div role="listitem" componentkey="urn:li:invitation:1234567890">
  //     <div>
  //       <a href="/in/jane-doe/"><strong>Jane Doe</strong></a> wants to connect
  //       <button aria-label="Ignore an invitation to connect from Jane Doe">Ignore</button>
  //       <button aria-label="Accept Jane Doe’s invitation">Accept</button>
  //     </div>
  //     <div>
  //       <span data-testid="expandable-text-box">Hi, would love to connect!</span>
  //       <a href="/messaging/compose/"><strong>Reply to Jane</strong></a>
  //     </div>
  //   </div>
  //
  // Once accepted, LinkedIn replaces the row with a "Jane is now a connection" banner,
  // so its Accept button disappears.
  const ACCEPT_SELECTOR = 'button[aria-label^="Accept "][aria-label$="invitation"]';
  const ROW_SELECTOR = '[componentkey^="urn:li:invitation:"]';
  const MESSAGE_SELECTOR = '[data-testid="expandable-text-box"]';

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function getAcceptButtons() {
    return Array.from(document.querySelectorAll(ACCEPT_SELECTOR));
  }

  // Requests that include a message are left for the user to handle
  function hasMessage(button) {
    return button.closest(ROW_SELECTOR).querySelector(MESSAGE_SELECTOR) !== null;
  }

  function getAcceptableButtons() {
    return getAcceptButtons().filter((button) => !hasMessage(button));
  }

  // The invitation list scrolls inside <main> (not the window) and loads 10 more
  // invitations each time it reaches the bottom. Resolves to true if any loaded.
  async function loadMore() {
    // LinkedIn only loads more invitations when it sees the list scrolled to the bottom,
    // and Chrome stops telling a hidden page about scrolling (tab in the background,
    // window minimized or fully covered). So while the page is hidden, wait until you
    // come back.
    if (document.hidden) {
      await new Promise((resolve) =>
        document.addEventListener("visibilitychange", resolve, { once: true })
      );
    }

    const main = document.querySelector("main");
    const before = getAcceptButtons().length;
    main.scrollTop = main.scrollHeight;
    await wait(LOAD_WAIT);
    return getAcceptButtons().length > before;
  }

  // Only run on the LinkedIn Received Invitations page — offer to go there from anywhere else
  if (!window.location.href.startsWith(PAGE_URL)) {
    if (confirm("This bookmarklet only works on the LinkedIn Received Invitations page. Go there now?")) {
      window.location.href = PAGE_URL;
    }
    return;
  }

  // Prevent running multiple instances at the same time
  if (document.getElementById(STATUS_ID)) {
    alert("Bulk accept is already running on this page.");
    return;
  }

  // Bail out early if there's nothing to accept
  if (getAcceptButtons().length === 0) {
    alert("No pending connection requests found on this page.");
    return;
  }

  if (!confirm("This will accept all connection requests without a message. Continue?")) {
    return;
  }

  // Create a floating status indicator (click to stop)
  const status = document.createElement("div");
  status.id = STATUS_ID;
  status.style.cssText =
    "position:fixed;top:10px;right:10px;background:#0a66c2;color:white;" +
    "padding:12px 20px;border-radius:8px;z-index:99999;font-size:14px;" +
    "font-family:system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,0.3);" +
    "cursor:pointer;";
  status.textContent = "Accepted: 0 — Click to stop";
  document.body.appendChild(status);

  let stopped = false;
  status.addEventListener("click", () => {
    stopped = true;
  });

  let totalAccepted = 0;
  let idleRounds = 0; // consecutive scrolls that loaded nothing new
  let lastClicked = null; // the Accept button clicked in the previous round
  let stalled = false; // set if LinkedIn stops responding to Accept clicks

  // Main loop: accept the topmost request without a message, load more when none are left
  while (!stopped) {
    const button = getAcceptableButtons()[0];

    // Nothing left on screen — scroll to load more, and stop once the list is exhausted
    if (!button) {
      if (await loadMore()) {
        idleRounds = 0;
      } else if (++idleRounds >= MAX_IDLE_ROUNDS) {
        break;
      }
      continue;
    }

    // The button we clicked last round is still here, so that accept didn't go
    // through (e.g. LinkedIn is rate-limiting). Stop instead of retrying it forever.
    if (button === lastClicked) {
      totalAccepted--;
      stalled = true;
      break;
    }

    button.click();
    lastClicked = button;
    totalAccepted++;
    status.textContent = "Accepted: " + totalAccepted + " — Click to stop";

    await wait(DELAY + Math.random() * JITTER);
  }

  // Release the single-instance guard now that the run is over
  status.removeAttribute("id");

  // Show final result and remove the status indicator after 5 seconds
  const message =
    "Done! Accepted " +
    totalAccepted +
    " people." +
    (stalled ? " (Stopped: LinkedIn didn't accept the last request)" : "") +
    (stopped ? " (Stopped by user)" : "");
  status.textContent = message;
  status.style.cursor = "default";
  setTimeout(() => status.remove(), 5000);
  alert(message);
})();
