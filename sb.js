/* Minimal Supabase client: just the RPC endpoint over fetch. */
(function () {
  var cfg = window.APP_CONFIG;
  var base = cfg.supabaseUrl.replace(/\/+$/, '');

  function rpc(fn, args) {
    return fetch(base + '/rest/v1/rpc/' + fn, {
      method: 'POST',
      headers: {
        'apikey': cfg.supabaseKey,
        'Authorization': 'Bearer ' + cfg.supabaseKey,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(args || {})
    }).then(function (res) {
      return res.text().then(function (txt) {
        var data = null;
        if (txt) { try { data = JSON.parse(txt); } catch (e) { data = txt; } }
        if (!res.ok) {
          var msg = (data && (data.message || data.error_description || data.hint)) || ('HTTP ' + res.status);
          var err = new Error(msg);
          err.status = res.status;
          err.code = data && data.code;
          throw err;
        }
        return data;
      });
    });
  }

  window.SB = { rpc: rpc };
})();
