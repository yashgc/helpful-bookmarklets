# Helpful Bookmarklets

A collection of useful browser bookmarklets for everyday tasks.

## What are Bookmarklets?

Bookmarklets are small JavaScript programs stored as browser bookmarks. When clicked, they run on the current page to perform useful actions.

## How to Add

Find a bookmarklet below, copy the contents of its `source.min.js` file, and paste it as a bookmark URL.

**Option A — Edit an existing bookmark:**

1. Create a new bookmark (any page).
2. Right-click the bookmark and select "Edit".
3. Replace the URL with the copied code.

**Option B — Bookmark Manager (Chromium-based browsers):**

1. Open the Bookmark Manager.
2. Click the three-dot menu and select "Add new bookmark".
3. Give it a name and paste the copied code as the URL.

Then click the bookmark on any relevant page to run it.

## Bookmarklets

### 1. gsheet-download — Download Current Sheet as Excel

Downloads the currently active sheet (tab) of a Google Spreadsheet as an `.xlsx` Excel file. Unlike the built-in download which exports the entire spreadsheet, this exports only the sheet you're viewing.

**Usage:** Navigate to a Google Sheets tab you want to download, then click the bookmarklet. The `.xlsx` file will download automatically.

**[Bookmarklet](bookmarklets/gsheet-download/source.min.js)** · **[Source](bookmarklets/gsheet-download/source.js)**

---

### 2. linkedin-bulk-unfollow — Bulk Unfollow on LinkedIn

Automatically unfollows everyone you're following from your LinkedIn Followers page. Useful for cleaning up auto-follows that happen when you accept connection requests, without affecting your explicit follows.

**Usage:** Go to your [LinkedIn Followers page](https://www.linkedin.com/mynetwork/network-manager/people-follow/followers/), then click the bookmarklet. It will confirm before starting, show a live counter, and scroll to load more. Click the status badge to stop early.

**[Bookmarklet](bookmarklets/linkedin-bulk-unfollow/source.min.js)** · **[Source](bookmarklets/linkedin-bulk-unfollow/source.js)**
