import { $, chrome } from './app.js';
chrome();

// A web component: everything inside lives in its own shadow DOM.
customElements.define('loyalty-card', class extends HTMLElement {
  connectedCallback() {
    const root = this.attachShadow({ mode: 'open' });
    root.innerHTML = `<style>label{font-weight:600;display:block}input,button{font:inherit;padding:.55rem .7rem .45rem;border-radius:6px;border:2px solid #8c7a98;color:#2b1736}input{width:100%;box-sizing:border-box;margin:.2rem 0 .7rem;background:#fff}button{background:#4a2259;border-color:#4a2259;color:#fff;font-weight:600;cursor:pointer}</style>
      <label for="phone">Mobile number</label><input id="phone" type="tel"><button>Check points</button><p role="status"></p>`;
    root.querySelector('button').onclick = () => {
      const phone = root.querySelector('input').value.trim();
      root.querySelector('p').textContent = /^[6-9]\d{9}$/.test(phone) ? `You have ${Number(phone.slice(-3)) + 100} points` : 'Enter a 10-digit mobile number';
    };
  }
});

$('#chat').onclick = () => { open('chat.html', 'tokri-chat', 'width=380,height=520'); $('#chat-status').textContent = 'Chat is open in another window'; };
addEventListener('message', (e) => { if (e.origin === location.origin && e.data === 'chat-ended') $('#chat-status').textContent = 'Chat ended'; });
