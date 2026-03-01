void (async function () {
  // Only run on the LinkedIn Followers page
  if (
    !window.location.href.includes("linkedin.com/mynetwork/network-manager/people-follow/followers")
  ) {
    alert("This bookmarklet only works on the LinkedIn Followers page.");
    return;
  }

  if (!confirm("This will unfollow everyone you follow on this page. Continue?")) {
    return;
  }

  function wait(ms) {
    return new Promise(function (resolve) {
      setTimeout(resolve, ms);
    });
  }

  // Find all "Following" buttons using their aria-label, which starts with
  // "Click to stop following". This avoids matching the "Following" tab button.
  function getFollowingButtons() {
    return Array.from(document.querySelectorAll('button[aria-label^="Click to stop following"]'));
  }

  // Create a floating status indicator (click to stop)
  var status = document.createElement("div");
  status.style.cssText =
    "position:fixed;top:10px;right:10px;background:#0a66c2;color:white;" +
    "padding:12px 20px;border-radius:8px;z-index:99999;font-size:14px;" +
    "font-family:system-ui,sans-serif;box-shadow:0 2px 8px rgba(0,0,0,0.3);" +
    "cursor:pointer;";
  status.textContent = "Unfollowed: 0 — Click to stop";
  document.body.appendChild(status);

  var stopped = false;
  status.addEventListener("click", function () {
    stopped = true;
  });

  var totalUnfollowed = 0;
  var DELAY = 1500; // 1.5 seconds between unfollows
  var SCROLL_WAIT = 2500; // wait after scrolling for content to load
  var emptyScrolls = 0; // track consecutive scrolls with no new content

  // Main loop: process visible buttons, scroll for more, repeat
  while (!stopped) {
    var buttons = getFollowingButtons();

    // No visible "Following" buttons — scroll to load more
    if (buttons.length === 0) {
      var prevHeight = document.documentElement.scrollHeight;
      window.scrollTo(0, document.documentElement.scrollHeight);
      await wait(SCROLL_WAIT);

      buttons = getFollowingButtons();
      if (buttons.length === 0) {
        // Check if the page actually grew (new content loaded)
        if (document.documentElement.scrollHeight === prevHeight) {
          emptyScrolls++;
          // Give up after 2 consecutive empty scrolls
          if (emptyScrolls >= 2) break;
        } else {
          emptyScrolls = 0;
        }
        continue;
      }
      emptyScrolls = 0;
    }

    // Click the first "Following" button to trigger the unfollow modal
    buttons[0].click();
    await wait(500);

    // Find and click the "Unfollow" confirmation button in the modal
    var modalBtn = document.querySelector("button[data-test-dialog-primary-btn]");

    if (modalBtn) {
      modalBtn.click();
      totalUnfollowed++;
      status.textContent = "Unfollowed: " + totalUnfollowed + " — Click to stop";
    } else {
      // Modal didn't appear — dismiss anything unexpected and move on
      document.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    }

    await wait(DELAY);
  }

  // Show final result and remove the status indicator after 5 seconds
  var message =
    "Done! Unfollowed " + totalUnfollowed + " people." + (stopped ? " (Stopped by user)" : "");
  status.textContent = message;
  status.style.cursor = "default";
  setTimeout(function () {
    status.remove();
  }, 5000);
  alert(message);
})();
