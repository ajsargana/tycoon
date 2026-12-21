'use strict';
/* a tiny EventSource for the headless game code (node 22 has none without a flag) */
const http = require('http');
module.exports = function makeEventSource(port, headers) {
  return function EventSourceImpl(url) {
    const self = this; let req = null, closed = false, buf = '';
    const u = new URL(url);
    const fail = () => { if (!closed && self.onerror) self.onerror({}); };
    req = http.request({ host: '127.0.0.1', port, path: u.pathname + u.search, headers: Object.assign({ Accept: 'text/event-stream' }, headers || {}) }, res => {
      res.setEncoding('utf8');
      res.on('data', d => {
        buf += d; let i;
        while ((i = buf.indexOf('\n\n')) >= 0) {
          const blk = buf.slice(0, i); buf = buf.slice(i + 2);
          const data = blk.split('\n').filter(l => l.startsWith('data:')).map(l => l.slice(5).replace(/^ /, '')).join('\n');
          if (data && !closed && self.onmessage) { try { self.onmessage({ data }); } catch (_) {} }
        }
      });
      res.on('end', fail); res.on('error', fail);
    });
    req.on('error', fail); req.end();
    this.close = () => { closed = true; try { req.destroy(); } catch (_) {} };
  };
};
