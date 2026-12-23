// NewtonIcons: a panel listing every icon in the repository's svg/ folder. Click one to insert
// it into the current page as a 24 x 24 frame. Icons are fetched each time the plugin opens, so
// the panel always shows the latest release; icons already placed in a design are not changed.

// Change this if the repository moves (for example to another GitHub organisation).
var REPO = 'amee-pixer/NewtonIcons';
var LIST_URL = 'https://api.github.com/repos/' + REPO + '/contents/svg?ref=main';
var SIZE = 24;

var svgs = {};

async function load() {
  var response = await fetch(LIST_URL);
  if (!response.ok) throw new Error('GitHub answered ' + response.status);
  var files = (await response.json()).filter(function (f) { return /\.svg$/.test(f.name); });
  await Promise.all(files.map(async function (file) {
    var r = await fetch(file.download_url);
    if (!r.ok) throw new Error('Could not download ' + file.name);
    svgs[file.name.replace(/\.svg$/, '')] = await r.text();
  }));
  return Object.keys(svgs).sort().map(function (name) { return { name: name, svg: svgs[name] }; });
}

function insert(name) {
  var svg = svgs[name];
  if (!svg) return;
  var node = figma.createNodeFromSvg(svg);
  node.rescale(SIZE / node.width);
  node.name = name;
  var center = figma.viewport.center;
  node.x = Math.round(center.x - SIZE / 2);
  node.y = Math.round(center.y - SIZE / 2);
  figma.currentPage.selection = [node];
  figma.notify('Inserted ' + name);
}

figma.showUI(__html__, { width: 320, height: 440, themeColors: true });

figma.ui.onmessage = function (message) {
  if (message.type === 'insert') insert(message.name);
};

load().then(
  function (icons) { figma.ui.postMessage({ type: 'icons', icons: icons }); },
  function (error) { figma.ui.postMessage({ type: 'error', message: error.message }); }
);
