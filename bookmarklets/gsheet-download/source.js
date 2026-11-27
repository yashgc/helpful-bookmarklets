(function () {
  // Ensure we're on a Google Sheets page
  if (
    !window.location.hostname.includes("docs.google.com") ||
    !window.location.pathname.includes("/spreadsheets/d/")
  ) {
    alert("This bookmarklet only works on Google Sheets.");
    return;
  }

  // Extract the spreadsheet ID from the URL
  // URL format: https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit#gid=SHEET_GID
  const match = window.location.pathname.match(/\/spreadsheets\/d\/([a-zA-Z0-9_-]+)/);
  if (!match) {
    alert("Could not find the spreadsheet ID in the URL.");
    return;
  }
  const spreadsheetId = match[1];

  // Extract the current sheet's GID from the URL hash
  // Default to 0 (first sheet) if no gid is present
  const gidMatch = window.location.hash.match(/gid=(\d+)/);
  const gid = gidMatch ? gidMatch[1] : "0";

  // Construct the export URL for the single sheet in Excel format
  const exportUrl =
    "https://docs.google.com/spreadsheets/d/" + spreadsheetId + "/export?format=xlsx&gid=" + gid;

  // Trigger the download by navigating to the export URL
  window.location.href = exportUrl;
})();
