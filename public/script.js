const form = document.getElementById('mergeForm');
const filesInput = document.getElementById('filesInput');
const status = document.getElementById('status');
const result = document.getElementById('result');

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  status.textContent = '';
  result.textContent = '';

  const files = filesInput.files;
  if (!files.length) {
    status.textContent = 'Please choose at least one file to merge.';
    return;
  }

  const formData = new FormData();
  for (const file of files) {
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
