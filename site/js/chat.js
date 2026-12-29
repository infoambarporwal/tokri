const $ = (s) => document.querySelector(s);
const say = (who, text) => { const p = document.createElement('p'), b = document.createElement('b'); b.textContent = who + ': '; p.append(b, text); $('#messages').append(p); };
$('#send').onsubmit = (e) => {
  e.preventDefault();
  const text = $('#msg').value.trim();
  if (!text) return;
  say('You', text); e.target.reset();
  setTimeout(() => say('Tokri', 'Thanks. This is a demo, so an automatic reply is all we have.'), 500);
};
$('#end').onclick = () => { opener?.postMessage('chat-ended', location.origin); close(); };
// The form starts disabled, so a message sent before this script loads is not lost.
for (const el of $('#send').elements) el.disabled = false;
