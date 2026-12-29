const $ = (s) => document.querySelector(s);
const stores = await (await fetch('../data/stores.json')).json();
$('#city').insertAdjacentHTML('beforeend', stores.map((s) => `<option value="${s.id}">${s.city}</option>`).join(''));
const show = (s) => {
  $('#city').value = s?.id ?? '';
  $('#result').innerHTML = s ? `<strong>${s.name} store</strong><p>${s.address}</p>` : '';
  $('#slots').hidden = !s;
  if (s) $('#slots').src = `slots.html?store=${s.id}`;
};
$('#city').onchange = (e) => show(stores.find((s) => s.id === e.target.value));
$('#near').onclick = () => navigator.geolocation.getCurrentPosition(
  ({ coords: c }) => show([...stores].sort((a, b) => Math.hypot(a.lat - c.latitude, a.lng - c.longitude) - Math.hypot(b.lat - c.latitude, b.lng - c.longitude))[0]),
  () => { $('#result').textContent = 'Location is off. Choose a city instead.'; });
