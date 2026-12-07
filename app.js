const fileInput = document.getElementById('fileInput');
const assetList = document.getElementById('assetList');
const assetCount = document.getElementById('assetCount');
const previewPlaceholder = document.getElementById('previewPlaceholder');
const videoPreview = document.getElementById('videoPreview');
const imagePreview = document.getElementById('imagePreview');
const selectedName = document.getElementById('selectedName');
let assets = [];
let selectedUrl = null;

function prettyType(file) {
  if (file.type.startsWith('video/')) return ['VIDEO', '▶'];
  if (file.type.startsWith('image/')) return ['IMAGE', '▧'];
  if (file.type.startsWith('audio/')) return ['AUDIO', '♫'];
  return ['FILE', '•'];
}
function selectAsset(asset, element) {
  document.querySelectorAll('.asset-item').forEach(el => el.classList.remove('selected'));
  element.classList.add('selected');
  selectedName.textContent = asset.file.name;
  if (selectedUrl) URL.revokeObjectURL(selectedUrl);
  selectedUrl = URL.createObjectURL(asset.file);
  videoPreview.hidden = true;
  imagePreview.hidden = true;
  previewPlaceholder.hidden = true;
  if (asset.file.type.startsWith('video/')) {
    videoPreview.src = selectedUrl;
    videoPreview.hidden = false;
  } else if (asset.file.type.startsWith('image/')) {
    imagePreview.src = selectedUrl;
    imagePreview.hidden = false;
  } else {
    previewPlaceholder.hidden = false;
    previewPlaceholder.querySelector('h2').textContent = 'Audio imported';
    previewPlaceholder.querySelector('p').textContent = asset.file.name + ' — audio preview will be added in a later step.';
  }
}
fileInput.addEventListener('change', () => {
  [...fileInput.files].forEach(file => {
    const asset = {file};
    assets.push(asset);
    const [type, icon] = prettyType(file);
    const item = document.createElement('div');
    item.className = 'asset-item';
    item.innerHTML = `<div class="asset-icon">${icon}</div><div style="min-width:0"><div class="asset-name"></div><div class="asset-type">${type}</div></div>`;
    item.querySelector('.asset-name').textContent = file.name;
    item.addEventListener('click', () => selectAsset(asset, item));
    if (assetList.querySelector('.empty-state')) assetList.innerHTML = '';
    assetList.appendChild(item);
  });
  assetCount.textContent = assets.length;
  fileInput.value = '';
});
document.querySelectorAll('.side-tab').forEach(tab => tab.addEventListener('click', () => {
  document.querySelectorAll('.side-tab').forEach(t => t.classList.remove('active'));
  tab.classList.add('active');
  const labels = {media:'Media Library',audio:'Audio Library',effects:'Effects Library',transitions:'Transitions Library'};
  document.getElementById('libraryTitle').textContent = labels[tab.dataset.tab];
}));
document.getElementById('askAiBtn').addEventListener('click', () => {
  const prompt = document.getElementById('aiPrompt').value.trim();
  document.getElementById('aiMessage').textContent = prompt
    ? 'Request saved in this interface. AI processing will be connected in a later development phase.'
    : 'Please type an editing instruction first.';
});
document.getElementById('saveBtn').addEventListener('click', () => {
  const data = {project:'VEXILON STUDIO AI',version:'0.1',assets:assets.map(a=>({name:a.file.name,type:a.file.type,size:a.file.size}))};
  const blob = new Blob([JSON.stringify(data,null,2)], {type:'application/json'});
  const a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = 'vexilon-project.json'; a.click(); URL.revokeObjectURL(a.href);
});
document.getElementById('exportBtn').addEventListener('click', () => alert('Video export engine will be added in a later phase. This is the interface preview.'));
document.getElementById('addTrackBtn').addEventListener('click', () => {
  const tracks = document.getElementById('tracks');
  const count = tracks.children.length + 1;
  const row = document.createElement('div'); row.className='track';
  row.innerHTML = `<div class="track-label"><b>${count <= 3 ? 'A' : 'V'}${count}</b><span>New Track</span></div><div class="track-lane"></div>`;
  tracks.appendChild(row);
});
let zoom = 60;
function updateZoom(){ document.querySelectorAll('.track-lane').forEach(lane => lane.style.backgroundSize = `${zoom}px 100%`); }
document.getElementById('zoomIn').addEventListener('click',()=>{zoom=Math.min(120,zoom+10);updateZoom();});
document.getElementById('zoomOut').addEventListener('click',()=>{zoom=Math.max(30,zoom-10);updateZoom();});
