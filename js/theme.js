// Local review never creates leads or analytics events.
window.smetikaPreview = ["localhost", "127.0.0.1", "[::1]", ""].includes(location.hostname);
try {
  if (localStorage.getItem("smetika-theme") === "current") document.documentElement.dataset.theme = "current";
} catch {
  /* The HTML default works without storage. */
}
