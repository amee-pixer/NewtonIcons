// Sync NewtonIcons: copies the repository's svg/ folder into this file's "Icons" board, one
// 24 x 24 component per icon. New icons are added, changed ones are redrawn in place (so
// instances in other files stay linked), and icons gone from the repository are only reported.
// Run it in the NewtonIcons library file, then publish the library.

// Change this if the repository moves (for example to another GitHub organisation).
var REPO = 'amee-pixer/NewtonIcons';
var LIST_URL = 'https://api.github.com/repos/' + REPO + '/contents/svg?ref=main';

var BOARD = 'Icons';
var SIZE = 24;

function codeName(name) {
  var parts = name.replace(/^newton\./, '').split('.');
  return parts[0] + parts.slice(1).map(function (p) { return p.charAt(0).toUpperCase() + p.slice(1); }).join('');
}

function getBoard() {
  var board = figma.currentPage.findOne(function (n) { return n.type === 'FRAME' && n.name === BOARD && n.parent === figma.currentPage; });
  if (board) return board;
  board = figma.createFrame();
  board.name = BOARD;
  board.x = 100;
  board.y = 100;
  board.layoutMode = 'HORIZONTAL';
  board.layoutWrap = 'WRAP';
  board.itemSpacing = 40;
  board.counterAxisSpacing = 40;
  board.paddingLeft = board.paddingRight = board.paddingTop = board.paddingBottom = 40;
  board.resize(5 * SIZE + 4 * 40 + 80, 100);
  board.primaryAxisSizingMode = 'FIXED';
  board.counterAxisSizingMode = 'AUTO';
  board.fills = [{ type: 'SOLID', color: { r: 1, g: 1, b: 1 } }];
  return board;
}

// Replaces a component's drawing and keeps the component itself, so instances stay linked.
function draw(component, svg) {
  var imported = figma.createNodeFromSvg(svg);
  var scale = SIZE / imported.width;
  var old = component.children.slice();
  for (var i = 0; i < old.length; i++) old[i].remove();
  var shapes = imported.children.slice();
  for (var j = 0; j < shapes.length; j++) {
    var shape = shapes[j];
    var x = shape.x, y = shape.y, w = shape.width, h = shape.height;
    component.appendChild(shape);
    shape.resize(w * scale, h * scale);
    shape.x = x * scale;
    shape.y = y * scale;
    shape.constraints = { horizontal: 'SCALE', vertical: 'SCALE' };
  }
  imported.remove();
}

function findIcon(board, name) {
  return board.findOne(function (n) { return n.type === 'COMPONENT' && n.name === name; });
}

function addIcon(board, name, svg) {
  var component = figma.createComponent();
  component.name = name;
  component.resize(SIZE, SIZE);
  component.fills = [];
  component.clipsContent = false;
  component.description = 'NewtonIcons. In Swift: .' + codeName(name) + '  In React Native: ' + name;
  board.appendChild(component);
  draw(component, svg);
  return component;
}

async function getJson(url) {
  var response = await fetch(url);
  if (!response.ok) throw new Error('GitHub answered ' + response.status + ' for ' + url);
  return response.json();
}

async function sync() {
  var files = (await getJson(LIST_URL)).filter(function (f) { return /\.svg$/.test(f.name); });
  if (files.length === 0) throw new Error('No SVGs found in svg/ of ' + REPO);

  var board = getBoard();
  var added = [], updated = [], inRepo = {};
  for (var i = 0; i < files.length; i++) {
    var file = files[i];
    var name = file.name.replace(/\.svg$/, '');
    inRepo[name] = true;
    var component = findIcon(board, name);
    // GitHub's hash of the file: unchanged hash, unchanged drawing.
    if (component && component.getSharedPluginData('newtonicons', 'sha') === file.sha) continue;

    var response = await fetch(file.download_url);
    if (!response.ok) throw new Error('Could not download ' + file.name);
    var svg = await response.text();
    if (component) {
      draw(component, svg);
      updated.push(name);
    } else {
      component = addIcon(board, name, svg);
      added.push(name);
    }
    component.setSharedPluginData('newtonicons', 'sha', file.sha);
  }

  var removed = board.children
    .filter(function (n) { return n.type === 'COMPONENT' && !inRepo[n.name]; })
    .map(function (n) { return n.name; });

  var summary = added.length + ' added, ' + updated.length + ' updated';
  if (removed.length) summary += '. No longer in the repository (left as is): ' + removed.join(', ');
  if (added.length + updated.length > 0) summary += '. Publish the library to send this to designers.';
  return summary;
}

sync().then(
  function (summary) { figma.closePlugin(summary); },
  function (error) { figma.closePlugin('Sync failed: ' + error.message); }
);
