const API_BASE_URL = 'http://10.13.106.188:8000';

export async function analyzeImage(imageUri) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 60000);

  try {
    // Build multipart form — server expects a file upload
    const formData = new FormData();
    formData.append('file', {
      uri: imageUri,
      name: 'skin.jpg',
      type: 'image/jpeg',
    });

    const response = await fetch(`${API_BASE_URL}/predict`, {
      method: 'POST',
      body: formData,
      signal: controller.signal,
    });

    clearTimeout(timeout);

    if (!response.ok) throw new Error(`Server error: ${response.status}`);
    return response.json();
    // Returns: { prediction, confidence, all_probs }

  } catch (err) {
    clearTimeout(timeout);
    if (err.name === 'AbortError') {
      throw new Error('Request timed out. Server is taking too long.');
    }
    throw err;
  }
}

export async function checkServerHealth() {
  try {
    const response = await fetch(`${API_BASE_URL}/health`);
    return response.ok;
  } catch {
    return false;
  }
}
