/* Network settings for the Android app.
   relay: the HTTPS address of your Tycoon server (the one that runs server/lan-server.js behind HTTPS),
          e.g.  relay: 'https://play.yourdomain.com'
          Set this so app players and website players share the same rooms and quick-match.
          Leave it '' to use the free public PeerJS broker (private rooms with friends only). */
window.TYCOON_NET = {
  relay: 'https://tycoongame.website',
};
