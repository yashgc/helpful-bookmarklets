void (async function () {
  // The page this bookmarklet runs on
  const PAGE_URL = "https://www.linkedin.com/mynetwork/network-manager/people-follow/followers/";
  const STATUS_ID = "__linkedin-bulk-unfollow-status"; // marks a run in progress
  const DELAY = 1000; // base wait between unfollows (ms)
  const JITTER = 500; // random extra wait so clicks aren't perfectly regular (ms)
  const MODAL_WAIT = 500; // wait for the unfollow confirmation modal to open (ms)
  const SCROLL_WAIT = 2500; // wait after scrolling for content to load (ms)
  const MAX_EMPTY_SCROLLS = 2; // give up after this many scrolls that load nothing new

  // Each follower row has one of these buttons (classes removed). "Following" means
  // you follow them back. Matching on the aria-label also skips the "Following" tab
  // button at the top of the page, which has no aria-label.
  //
  //   <button aria-label="Click to stop following Jane Doe"><span>Following</span></button>
  //   <button aria-label="Click to follow Jane Doe"><span>Follow</span></button>
  const FOLLOWING_SELECTOR = 'button[aria-label^="Click to stop following"]';
  // Clicking "Following" opens a confirmation popup; this is its "Unfollow" button
  const CONFIRM_SELECTOR = "button[data-test-dialog-primary-btn]";

  function wait(ms) {
    return new Promise((resolve) => setTimeout(resolve, ms));
  }

  function getFollowingButtons() {
    return Array.from(document.querySelectorAll(FOLLOWING_SELECTOR));
  }

  // Only run on the LinkedIn Followers page — offer to go there from anywhere else
  if (!window.location.href.startsWith(PAGE_URL)) {
    if (confirm("This bookmarklet only works on the LinkedIn Followers page. Go there now?")) {
      window.location.href = PAGE_URL;
    }
    return;
  }

  // Prevent running multiple instances at the same time
  if (document.getElementById(STATUS_ID)) {
    alert("Bulk unfollow is already running on this page.");
    return;
  }

  if (!confirm("This will unfollow everyone you follow on this page. Continue?")) {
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
  status.textContent = "Unfollowed: 0 — Click to stop";
  document.body.appendChild(status);

  let stopped = false;
  status.addEventListener("click", () => {
    stopped = true;
  });

  let totalUnfollowed = 0;
  let emptyScrolls = 0; // consecutive scrolls with no new content

  // Main loop: process visible buttons, scroll for more, repeat
  while (!stopped) {
    let buttons = getFollowingButtons();

    // No visible "Following" buttons — scroll to load more. This page scrolls the
    // window itself and loads 10 more followers each time it reaches the bottom.
    if (buttons.length === 0) {
      // LinkedIn only loads more followers when it sees the page scrolled to the bottom,
      // and Chrome stops telling a hidden page about scrolling (tab in the background,
      // window minimized or fully covered). So while the page is hidden, wait until you
      // come back.
      if (document.hidden) {
        await new Promise((resolve) =>
          document.addEventListener("visibilitychange", resolve, { once: true })
        );
      }

      const prevHeight = document.documentElement.scrollHeight;
      window.scrollTo(0, document.documentElement.scrollHeight);
      await wait(SCROLL_WAIT);

      buttons = getFollowingButtons();
      if (buttons.length === 0) {
        // Check if the page actually grew (new content loaded)
        if (document.documentElement.scrollHeight === prevHeight) {
          emptyScrolls++;
          if (emptyScrolls >= MAX_EMPTY_SCROLLS) break;
        } else {
          emptyScrolls = 0;
        }
        continue;
      }
      emptyScrolls = 0;
    }

    // Click the first "Following" button to trigger the unfollow modal
    buttons[0].click();
    await wait(MODAL_WAIT);

    // Find and click the "Unfollow" confirmation button in the modal
    const modalBtn = document.querySelector(CONFIRM_SELECTOR);

    if (modalBtn) {
      modalBtn.click();
      totalUnfollowed++;
      status.textContent = "Unfollowed: " + totalUnfollowed + " — Click to stop";
    } else {
      // Modal didn't appear — dismiss anything unexpected and move on
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    }

    await wait(DELAY + Math.random() * JITTER);
  }

  // Release the single-instance guard now that the run is over
  status.removeAttribute("id");

  // Show final result and remove the status indicator after 5 seconds
  const message =
    "Done! Unfollowed " + totalUnfollowed + " people." + (stopped ? " (Stopped by user)" : "");
  status.textContent = message;
  status.style.cursor = "default";
  setTimeout(() => status.remove(), 5000);
  alert(message);
})();
