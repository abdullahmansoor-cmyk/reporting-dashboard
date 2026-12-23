// Gets the signed user context from GoHighLevel, fetches the data, then starts the dashboard.
(async () => {
  const say = (msg) => { document.getElementById('page').textContent = msg; };
  const sso = () => new Promise((resolve, reject) => {
    if (window.parent === window) return reject(new Error('Open this dashboard from the menu inside GoHighLevel.'));
    const timer = setTimeout(() => reject(new Error('GoHighLevel did not answer. Reload the page.')), 15000);
    addEventListener('message', function on({ data, source }) {
      if (source !== window.parent && source !== window.top) return;
      if (data?.message !== 'REQUEST_USER_DATA_RESPONSE') return;
      clearTimeout(timer); removeEventListener('message', on); resolve(data.payload);
    });
    window.parent.postMessage({ message: 'REQUEST_USER_DATA' }, '*');
  });
  try {
    say('Loading live data from GoHighLevel...');
    const payload = await sso();
    const post = async (body) => {
      const res = await fetch(window.EMH_API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ sso: payload, ...body }) });
      if (!res.ok) throw new Error(res.status === 401 ? 'You do not have access to this dashboard.' : 'Could not load data. Try again in a minute.');
      return res.json();
    };
    const data = await post({});
    // The dashboard page only arrives after the server has verified the user
    window.EMH_DATA = data;
    window.EMH_SAVE = (key, value) => post({ action: 'goal', key, value });
    document.open();
    document.write(data.page);
    document.close();
  } catch (e) {
    say(e.message);
  }
})();
