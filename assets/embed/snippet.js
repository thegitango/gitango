// Shows a snippet on another website. The server calls this function with the HTML of
// the files and the styles. They're in a shadow root, so the styles of the website and
// of the snippet don't affect each other.
(given) => {
  const script = document.currentScript;

  if (!script) {
    return;
  }

  const host = document.createElement('div');
  const root = host.attachShadow({ mode: 'open' });
  const sheet = new CSSStyleSheet();

  host.className = 'tango-snippet';

  if (given.theme) {
    host.dataset.theme = given.theme;
  }

  sheet.replaceSync(given.style);
  root.adoptedStyleSheets = [sheet];
  root.innerHTML = given.html;
  script.after(host);
}
