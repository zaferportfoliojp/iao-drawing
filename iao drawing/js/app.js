const canvas = document.getElementById('canvas');
const ctx = canvas.getContext('2d', { willReadFrequently: true });

const colorPicker = document.getElementById('colorPicker');
const sizePicker = document.getElementById('sizePicker');
const sizeLabel = document.getElementById('sizeLabel');
const statusEl = document.getElementById('status');

const penBtn = document.getElementById('penBtn');
const eraserBtn = document.getElementById('eraserBtn');
const fillBtn = document.getElementById('fillBtn');
const clearBtn = document.getElementById('clearBtn');
const undoBtn = document.getElementById('undoBtn');
const redoBtn = document.getElementById('redoBtn');

const pageSelect = document.getElementById('pageSelect');
const addPageBtn = document.getElementById('addPageBtn');
const deletePageBtn = document.getElementById('deletePageBtn');

const exportBtn = document.getElementById('exportBtn');
const saveBtn = document.getElementById('saveBtn');
const resetAllBtn = document.getElementById('resetAllBtn');

const SWATCHES = ['#000000','#ffffff','#ef4444','#f59e0b','#fbbf24','#10b981','#22c55e','#3b82f6','#6366f1','#8b5cf6','#ec4899','#6b7280'];
const STORAGE_KEY = 'iao-drawing.pages.v1';

let tool = 'brush';
let drawing = false;
let last = null;
let undoStack = [];
let redoStack = [];
let pages = [];
let currentPageId = null;

function setStatus() {
  statusEl.textContent = `${tool} • ${sizePicker.value}px • ${colorPicker.value}`;
}
function pushUndo() {
  undoStack.push(canvas.toDataURL('image/png'));
  if (undoStack.length > 100) undoStack.shift();
  redoStack = [];
}
function restoreFromDataURL(url) {
  const img = new Image();
  img.onload = () => { ctx.clearRect(0,0,canvas.width,canvas.height); ctx.drawImage(img,0,0); };
  img.src = url;
}
function savePageToState() {
  const idx = pages.findIndex(p => p.id === currentPageId);
  if (idx >= 0) pages[idx].data = canvas.toDataURL('image/png');
  localStorage.setItem(STORAGE_KEY, JSON.stringify(pages));
}
function loadPageToCanvas(page) {
  ctx.clearRect(0,0,canvas.width,canvas.height);
  if (page?.data) restoreFromDataURL(page.data);
}
function addPage(name = null) {
  const id = crypto.randomUUID();
  const page = { id, name: name || `Page ${pages.length + 1}`, data: null };
  pages.push(page);
  currentPageId = id;
  renderPages();
  loadPageToCanvas(page);
  pushUndo();
}
function deleteCurrentPage() {
  if (!currentPageId) return;
  const idx = pages.findIndex(p => p.id === currentPage