// Tiny matchmaking server for Tycoon (replaces the free public one).
// Run:  npm install peer   then   node peer-server.js
const { PeerServer } = require('peer');
const port = process.env.PORT || 9000;
PeerServer({ port, path: '/tycoon', key: 'peerjs', concurrent_limit: 5000, allow_discovery: false });
console.log('Tycoon matchmaking server running on port ' + port);
