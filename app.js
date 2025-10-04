// ======== VARIABLES ========
const navButtons = document.querySelectorAll('.nav-btn');
const screens = document.querySelectorAll('.screen');
const themeSelect = document.getElementById('theme');
const fontSizeInput = document.getElementById('fontsize');
const fontSizeValue = document.getElementById('fontsize-value');
const animationsCheckbox = document.getElementById('animations');

const folderInput = document.getElementById('folderName');
const createFolderBtn = document.getElementById('createFolder');
const foldersContainer = document.getElementById('foldersContainer');
const folderListConfig = document.getElementById('folderListConfig');

const folderView = document.getElementById('folderView');
const folderTitle = document.getElementById('folderTitle');
const folderContent = document.getElementById('folderContent');
const backToFolders = document.getElementById('backToFolders');

// NUEVOS ELEMENTOS (agregar videos desde configuración)
const folderSelectConfig = document.createElement('select');
folderSelectConfig.id = 'folderSelectConfig';
folderSelectConfig.style.marginLeft = '10px';

let folders = []; // { name, image, videos: [{url, name}] }
let currentFolderIndex = null;

// ======= Navegación =======
navButtons.forEach(btn => {
  btn.addEventListener('click', () => {
    const target = btn.dataset.route;
    screens.forEach(sec => sec.classList.add('hidden'));
    document.getElementById(target).classList.remove('hidden');

    navButtons.forEach(b => b.classList.remove('active'));
    btn.classList.add('active');

    if (target === 'anime') renderFolders();
    if (target === 'config') renderFolderListConfig();
  });
});

// ======= Tema =======
themeSelect.addEventListener('change', () => {
  document.body.className = '';
  document.body.classList.add(`${themeSelect.value}-mode`);
});

// ======= Tamaño de fuente =======
fontSizeInput.addEventListener('input', () => {
  const size = fontSizeInput.value + 'px';
  document.body.style.fontSize = size;
  fontSizeValue.textContent = size;
});

// ======= Animaciones =======
animationsCheckbox.addEventListener('change', () => {
  document.body.style.transition = animationsCheckbox.checked
    ? 'background 0.3s, color 0.3s'
    : 'none';
});

// ======= Crear carpeta =======
createFolderBtn.addEventListener('click', () => {
  const name = folderInput.value.trim();
  if (!name) return alert("Escribe un nombre para la carpeta.");
  folders.push({ name, image: null, videos: [] });
  folderInput.value = "";
  renderFolderListConfig();
  renderFolders();
  updateFolderSelectConfig();
});

// ======= Mostrar carpetas =======
function renderFolders() {
  foldersContainer.innerHTML = '';
  folders.forEach((f, i) => {
    const folder = document.createElement('div');
    folder.classList.add('folder');
    folder.innerHTML = `
      ${f.image ? `<img src="${f.image}" alt="${f.name}">` : ''}
      <div class="folder-name">${f.name}</div>
    `;
    folder.addEventListener('click', () => openFolder(i));
    foldersContainer.appendChild(folder);
  });
}

// ======= Abrir carpeta =======
function openFolder(index) {
  currentFolderIndex = index;
  const folder = folders[index];
  folderTitle.textContent = folder.name;
  renderVideos();
  screens.forEach(sec => sec.classList.add('hidden'));
  folderView.classList.remove('hidden');
}

// ======= Volver atrás =======
backToFolders.addEventListener('click', () => {
  folderView.classList.add('hidden');
  document.getElementById('anime').classList.remove('hidden');
});

// ======= Renderizar videos =======
function renderVideos() {
  if (currentFolderIndex === null) return;
  const folder = folders[currentFolderIndex];
  folderContent.innerHTML = '';

  if (folder.videos.length === 0) {
    folderContent.innerHTML = '<p>Esta carpeta está vacía.</p>';
    return;
  }

  folder.videos.forEach((video, i) => {
    const videoBox = document.createElement('div');
    videoBox.classList.add('video-box');

    let embedElement = '';

    // 🔹 Detectar tipo de video
    if (video.url.includes('youtube.com/watch')) {
      const embedUrl = video.url.replace('watch?v=', 'embed/');
      embedElement = `<iframe src="${embedUrl}" frameborder="0" allowfullscreen></iframe>`;
    } else if (video.url.includes('dailymotion.com/video')) {
      const id = video.url.split('/video/')[1].split('_')[0];
      embedElement = `<iframe src="https://www.dailymotion.com/embed/video/${id}" frameborder="0" allowfullscreen></iframe>`;
    } else if (video.url.includes('dropboxusercontent.com')) {
      embedElement = `
        <video src="${video.url}" controls preload="metadata" style="width:60%; border-radius:10px;"></video>
      `;
    } else {
      embedElement = `<p>Enlace no compatible</p>`;
    }

    videoBox.innerHTML = `
      <h4 style="text-align:center; margin-bottom:10px;">${video.name}</h4>
      <div style="display:flex; justify-content:center;">${embedElement}</div>
    `;

    folderContent.appendChild(videoBox);
  });
}

// ======= Configuración =======
function renderFolderListConfig() {
  folderListConfig.innerHTML = '';

  // Sección de agregar videos
  const addVideoSection = document.createElement('div');
  addVideoSection.classList.add('config-option');
  addVideoSection.innerHTML = `
    <h3>Agregar Videos</h3>
    <input type="text" id="videoUrl" placeholder="Pega el enlace del video (Dropbox, YouTube, Dailymotion)">
    <button id="addVideoBtn">Agregar Video</button>
  `;
  addVideoSection.querySelector('button').before(folderSelectConfig);
  folderListConfig.appendChild(addVideoSection);

  // Actualizar select de carpetas
  updateFolderSelectConfig();

  // Reasignar eventos
  addVideoSection.querySelector('#addVideoBtn').addEventListener('click', () => {
    const folderIndex = folderSelectConfig.value;
    if (folderIndex === "" || folderIndex === null) return alert("Selecciona una carpeta.");

    let url = addVideoSection.querySelector('#videoUrl').value.trim();
    if (!url) return alert("Por favor, pega un enlace de video.");

    if (url.includes("dropbox.com")) {
      url = url.replace("www.dropbox.com", "dl.dropboxusercontent.com").replace("?dl=0", "");
    }

    const name = prompt("Nombre del video:", "Nuevo video") || "Sin nombre";
    folders[folderIndex].videos.push({ url, name });
    addVideoSection.querySelector('#videoUrl').value = "";
    alert("✅ Video agregado correctamente.");
  });

  // Lista de carpetas configurables
  folders.forEach((f, i) => {
    const div = document.createElement('div');
    div.classList.add('folder-item-config');
    div.innerHTML = `
      <span>${f.name}</span>
      <div>
        <button class="rename-btn">✏️</button>
        <button class="img-btn">🖼️</button>
        <button class="delete-folder-btn">🗑️ Eliminar Carpeta</button>
        <input type="file" accept="image/*" class="img-input" hidden>
      </div>
    `;
    folderListConfig.appendChild(div);

    div.querySelector('.rename-btn').addEventListener('click', () => {
      const newName = prompt("Nuevo nombre:", f.name);
      if (newName) {
        folders[i].name = newName;
        renderFolderListConfig();
        renderFolders();
      }
    });

    div.querySelector('.delete-folder-btn').addEventListener('click', () => {
      if (confirm(`¿Eliminar carpeta "${f.name}" y todos sus videos?`)) {
        folders.splice(i, 1);
        renderFolderListConfig();
        renderFolders();
      }
    });

    const imgInput = div.querySelector('.img-input');
    div.querySelector('.img-btn').addEventListener('click', () => imgInput.click());
    imgInput.addEventListener('change', e => {
      const file = e.target.files[0];
      if (file) {
        const reader = new FileReader();
        reader.onload = e => {
          folders[i].image = e.target.result;
          renderFolders();
        };
        reader.readAsDataURL(file);
      }
    });
  });
}

// ======= Actualizar lista de carpetas en select =======
function updateFolderSelectConfig() {
  folderSelectConfig.innerHTML = '';
  const defaultOption = document.createElement('option');
  defaultOption.value = "";
  defaultOption.textContent = "-- Selecciona una carpeta --";
  folderSelectConfig.appendChild(defaultOption);

  folders.forEach((f, i) => {
    const opt = document.createElement('option');
    opt.value = i;
    opt.textContent = f.name;
    folderSelectConfig.appendChild(opt);
  });
}
