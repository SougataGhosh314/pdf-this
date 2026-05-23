const form = document.getElementById('mergeForm');
const filesInput = document.getElementById('filesInput');
const fileList = document.getElementById('fileList');
const status = document.getElementById('status');
const result = document.getElementById('result');

let selectedFiles = [];

function renderFileList() {
  fileList.innerHTML = '';
  if (selectedFiles.length === 0) {
    fileList.textContent = 'No files selected.';
    return;
  }

  selectedFiles.forEach((file, idx) => {
    const row = document.createElement('div');
    row.style.display = 'flex';
    row.style.alignItems = 'center';
    row.style.justifyContent = 'space-between';
    row.style.padding = '6px 0';

    const name = document.createElement('div');
    name.textContent = `${idx + 1}. ${file.name}`;
    name.style.flex = '1';

    const controls = document.createElement('div');

    const upBtn = document.createElement('button');
    upBtn.type = 'button';
    upBtn.textContent = '↑';
    upBtn.disabled = idx === 0;
    upBtn.addEventListener('click', () => {
      if (idx === 0) return;
      const tmp = selectedFiles[idx - 1];
      selectedFiles[idx - 1] = selectedFiles[idx];
      selectedFiles[idx] = tmp;
      renderFileList();
    });

    const downBtn = document.createElement('button');
    downBtn.type = 'button';
    downBtn.textContent = '↓';
    downBtn.disabled = idx === selectedFiles.length - 1;
    downBtn.addEventListener('click', () => {
      if (idx === selectedFiles.length - 1) return;
      const tmp = selectedFiles[idx + 1];
      selectedFiles[idx + 1] = selectedFiles[idx];
      selectedFiles[idx] = tmp;
      renderFileList();
    });

    const removeBtn = document.createElement('button');
    removeBtn.type = 'button';
    removeBtn.textContent = 'Remove';
    removeBtn.addEventListener('click', () => {
      selectedFiles.splice(idx, 1);
      renderFileList();
    });

    controls.appendChild(upBtn);
    controls.appendChild(downBtn);
    controls.appendChild(removeBtn);

    row.appendChild(name);
    row.appendChild(controls);
    fileList.appendChild(row);
  });
}

filesInput.addEventListener('change', (e) => {
  const incoming = Array.from(e.target.files || []);
  selectedFiles = selectedFiles.concat(incoming);
  renderFileList();
  filesInput.value = '';
});

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  status.textContent = '';
  result.textContent = '';

  if (!selectedFiles.length) {
    status.textContent = 'Please choose at least one file to merge.';
    return;
  }

  const formData = new FormData();
  for (const file of selectedFiles) {
    formData.append('files', file, file.name);
  }

  status.textContent = 'Uploading files and generating merged PDF...';
  try {
    const response = await fetch('/merge', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const text = await response.text();
      throw new Error(text || 'Server error during merge.');
    }

    const blob = await response.blob();
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = 'merged.pdf';
    link.textContent = 'Download merged PDF';
    result.innerHTML = '';
    result.appendChild(link);
    status.textContent = 'Merged PDF ready.';
  } catch (error) {
    status.textContent = `Error: ${error.message}`;
  }
});
