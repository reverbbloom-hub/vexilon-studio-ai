(() => {
  'use strict';
  const input = document.getElementById('mediaInput');
  const mediaList = document.getElementById('mediaList');
  const mediaCount = document.getElementById('mediaCount');
  const video = document.getElementById('videoPreview');
  const image = document.getElementById('imagePreview');
  const emptyPreview = document.getElementById('monitorEmpty');
  const media = [];
  let selectedMedia = null;
  let selectedClip = null;
  let currentObjectUrl = null;
  let clipNumber = 0;
  let currentFilter = 'all';

  const typeOf = file => file.type.startsWith('video/') ? 'video' : file.type.startsWith('image/') ? 'image' : file.type.startsWith('audio/') ? 'audio' : 'other';
  const formatSize = bytes => bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(0)} KB` : `${(bytes / (1024 * 1024)).toFixed(1)} MB`;

  function showPreview(item) {
    selectedMedia = item;
    if (currentObjectUrl) URL.revokeObjectURL(currentObjectUrl);
    currentObjectUrl = URL.createObjectURL(item.file);
    video.hidden = true; image.hidden = true; emptyPreview.hidden = true;
    if (item.type === 'video') {
      video.src = currentObjectUrl; video.hidden = false;
    } else if (item.type === 'image') {
      image.src = currentObjectUrl; image.hidden = false;
    } else {
      emptyPreview.hidden = false;
      emptyPreview.querySelector('h2').textContent = 'Audio selected';
      emptyPreview.querySelector('p').textContent = 'Audio is imported. Audio preview controls will be added in a later phase.';
    }
    document.getElementById('previewName').textContent = item.file.name;
    document.getElementById('propertyName').textContent = item.file.name;
    document.getElementById('propertyType').textContent = item.type.toUpperCase();
    document.getElementById('propertySize').textContent = formatSize(item.file.size);
    document.querySelectorAll('.media-item').forEach(el => el.classList.toggle('selected', el.dataset.id === item.id));
  }

  function renderMedia() {
    mediaList.replaceChildren();
    const shown = media.filter(item => currentFilter === 'all' || item.type === currentFilter);
    mediaCount.textContent = String(media.length);
    if (!shown.length) {
      const empty = document.createElement('div');
      empty.className = 'empty';
      empty.textContent = media.length ? 'No files in this category.' : 'No media imported yet.';
      mediaList.appendChild(empty);
      return;
    }
    shown.forEach(item => {
      const row = document.createElement('div');
      row.className = 'media-item' + (selectedMedia === item ? ' selected' : '');
      row.dataset.id = item.id;
      row.draggable = true;
      const icon = document.createElement('div');
      icon.className = 'media-icon';
      icon.textContent = item.type === 'video' ? '▶' : item.type === 'image' ? '▧' : '♫';
      const meta = document.createElement('div');
      meta.className = 'media-meta';
      const name = document.createElement('div'); name.className = 'media-name'; name.textContent = item.file.name;
      const type = document.createElement('div'); type.className = 'media-type'; type.textContent = `${item.type.toUpperCase()} · ${formatSize(item.file.size)}`;
      meta.append(name, type);
      const add = document.createElement('button'); add.className = 'add-media'; add.type = 'button'; add.textContent = 'Add';
      add.addEventListener('click', event => { event.stopPropagation(); addToTimeline(item); });
      row.append(icon, meta, add);
      row.addEventListener('click', () => showPreview(item));
      row.addEventListener('dragstart', event => event.dataTransfer.setData('text/plain', item.id));
      mediaList.appendChild(row);
    });
  }

  function addToTimeline(item, lane) {
    const targetKind = item.type === 'audio' ? 'audio' : 'video';
    const targetLane = lane || [...document.querySelectorAll('.track-lane')].find(el => el.dataset.kind === targetKind);
    if (!targetLane || targetLane.dataset.kind !== targetKind) {
      document.getElementById('timelineMessage').textContent = 'Audio files go on audio tracks; video and images go on video tracks.';
      return;
    }
    clipNumber += 1;
    const clip = document.createElement('button');
    clip.type = 'button';
    clip.className = 'clip' + (targetKind === 'audio' ? ' audio' : '');
    clip.textContent = item.file.name;
    clip.title = `${item.file.name} — click to select`;
    clip.style.left = `${5 + ((clipNumber - 1) % 5) * 8}px`;
    clip.addEventListener('click', () => {
      document.querySelectorAll('.clip').forEach(el => el.classList.remove('selected'));
      clip.classList.add('selected');
      selectedClip = {item, element: clip};
      showPreview(item);
      document.getElementById('timelineMessage').textContent = `Selected timeline clip: ${item.file.name}`;
    });
    targetLane.appendChild(clip);
    document.getElementById('timelineMessage').textContent = `Added ${item.file.name} to timeline.`;
  }

  input.addEventListener('change', () => {
    [...input.files].forEach(file => {
      const type = typeOf(file);
      if (type === 'other') return;
      media.push({id: `media-${media.length + 1}`, file, type});
    });
    renderMedia();
    input.value = '';
  });

  document.querySelectorAll('.tab').forEach(tab => tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    tab.classList.add('active');
    currentFilter = tab.dataset.filter;
    renderMedia();
  }));

  function addTrack(kind) {
    const list = document.getElementById('trackList');
    const number = [...list.querySelectorAll('.track')].filter(row => row.dataset.kind === kind).length + 1;
    const row = document.createElement('div'); row.className = 'track'; row.dataset.kind = kind;
    const label = document.createElement('div'); label.className = 'track-label';
    const badge = document.createElement('b'); badge.textContent = `${kind === 'video' ? 'V' : 'A'}${number}`;
    const name = document.createElement('span'); name.textContent = `${kind === 'video' ? 'Video' : 'Audio'} ${number}`;
    label.append(badge, name);
    const lane = document.createElement('div'); lane.className = 'track-lane' + (kind === 'audio' ? ' audio-lane' : '');
    row.append(label, lane); list.appendChild(row); enableDrop(lane);
  }
  function enableDrop(lane) {
    lane.addEventListener('dragover', event => { event.preventDefault(); lane.classList.add('drag-over'); });
    lane.addEventListener('dragleave', () => lane.classList.remove('drag-over'));
    lane.addEventListener('drop', event => {
      event.preventDefault(); lane.classList.remove('drag-over');
      const item = media.find(entry => entry.id === event.dataTransfer.getData('text/plain'));
      if (item) addToTimeline(item, lane);
    });
  }
  document.querySelectorAll('.track-lane').forEach(enableDrop);
  document.getElementById('addVideoTrack').addEventListener('click', () => addTrack('video'));
  document.getElementById('addAudioTrack').addEventListener('click', () => addTrack('audio'));
  document.getElementById('clearTimeline').addEventListener('click', () => {
    document.querySelectorAll('.track-lane').forEach(lane => lane.replaceChildren());
    selectedClip = null;
    document.getElementById('timelineMessage').textContent = 'Timeline cleared.';
  });
  document.getElementById('prepareRequest').addEventListener('click', () => {
    const prompt = document.getElementById('aiPrompt').value.trim();
    document.getElementById('aiStatus').textContent = prompt ? 'Your instruction is ready for the AI phase. AI execution is not active in this early build.' : 'Enter an editing instruction first.';
  });
  document.getElementById('saveProject').addEventListener('click', () => {
    const project = {
      app: 'VEXILON STUDIO AI', version: '0.1',
      media: media.map(item => ({name:item.file.name,type:item.type,size:item.file.size})),
      note: 'Early build project metadata only. Media files are not embedded.'
    };
    const blob = new Blob([JSON.stringify(project, null, 2)], {type:'application/json'});
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a'); link.href = url; link.download = 'vexilon-project.json'; link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  });
  document.getElementById('exportProject').addEventListener('click', () => {
    alert('Video export is not implemented in this early build. It will be added after the editing engine phase.');
  });
})();