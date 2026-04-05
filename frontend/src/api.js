// api.js
// All fetch calls to the backend. Using native fetch (no axios).

const BASE_URL = '/'; // proxied by Vite to localhost:3001

/**
 * Generate UML from C++ code.
 * @param {string} code - C++ source
 * @param {string} mode - "strict" | "smart"
 * @returns {Promise<{uml, imageUrl, parsed, stats}>}
 */
export async function generateUML(code, mode = 'strict') {
  const res = await fetch(`${BASE_URL}generate-uml`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ code, mode }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || `Server error ${res.status}`);
  }

  return data;
}

/**
 * Get a text explanation of the diagram.
 * @param {Object} parsed - Parsed diagram object from /generate-uml
 * @param {string} mode - "strict" | "smart"
 * @returns {Promise<{explanation: string}>}
 */
export async function explainUML(parsed, mode = 'strict') {
  const res = await fetch(`${BASE_URL}explain-uml`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ parsed, mode }),
  });

  const data = await res.json();

  if (!res.ok) {
    throw new Error(data.error || `Server error ${res.status}`);
  }

  return data;
}