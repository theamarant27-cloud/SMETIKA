const printButton = document.querySelector("#print");
printButton.hidden = false;
printButton.addEventListener("click", () => window.print());

// Discourage casual copying of the document while preserving links and printing.
const article = document.querySelector("[data-document]");
for (const event of ["contextmenu", "dragstart"]) {
  article.addEventListener(event, (e) => {
    if (!e.target.closest("a")) e.preventDefault();
  });
}
document.addEventListener("copy", (event) => {
  const selection = window.getSelection();
  if (article.contains(event.target) || (selection?.rangeCount && selection.getRangeAt(0).intersectsNode(article))) {
    event.preventDefault();
  }
});
