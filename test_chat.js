// Test script to POST a sample conversation to /api/chat
const port = process.env.PORT || 3000;
const base = `http://localhost:${port}`;

const conversation = [
  { role: 'user', text: 'Hi there, this is a test.' }
];

async function run() {
  try {
    const res = await fetch(`${base}/api/chat`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ conversation })
    });
    const data = await res.json();
    console.log('Status:', res.status);
    console.log('Body:', data);
  } catch (e) {
    console.error('Request failed:', e.message || e);
  }
}

run();
