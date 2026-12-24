// ~*~ Old Border Shandalar - Shared Components ~*~
// Replaces duplicated sidebar, mobile nav, and ribbon across all pages.
// Uses document.write() for synchronous injection (no FOUC) — just like the 90s!
// NOTE: All HTML here is static hardcoded strings — no user input, no XSS vector.

(function() {

  // === ACTIVE PAGE DETECTION ===
  var page = location.pathname.split('/').pop() || 'index.html';
  if (page === '' || page === 'docs') page = 'index.html';

  function activeClass(href) {
    return page === href ? ' active' : '';
  }

  // === FAVICON ===
  if (!document.querySelector('link[rel="icon"]')) {
    var link = document.createElement('link');
    link.rel = 'icon';
    link.type = 'image/svg+xml';
    link.href = 'favicon.svg';
    document.head.appendChild(link);
  }

  // === CORNER RIBBON ===
  document.write('<div class="corner-ribbon"><span>100% FREE</span>OPEN SOURCE</div>');

  // === MOBILE NAV ===
  document.write(
    '<div class="mobile-nav">' +
    '<a href="index.html"><img src="gifs/nav/house.png" width="16" height="16" alt=""> Home</a>' +
    '<a href="features.html"><img src="gifs/nav/star.png" width="16" height="16" alt=""> Features</a>' +
    '<a href="howtoplay.html"><img src="gifs/nav/joystick.png" width="16" height="16" alt=""> How to Play</a>' +
    '<a href="guide.html"><img src="gifs/nav/book_open.png" width="16" height="16" alt=""> Guide</a>' +
    '<a href="precon.html"><img src="gifs/nav/page_white_stack.png" width="16" height="16" alt=""> Precons</a>' +
    '<a href="community.html"><img src="gifs/nav/group.png" width="16" height="16" alt=""> Community</a>' +
    '<a href="decks.html"><img src="gifs/nav/table.png" width="16" height="16" alt=""> User Decks</a>' +
    '<a href="changelog.html"><img src="gifs/nav/script.png" width="16" height="16" alt=""> Changelog</a>' +
    '<a href="modern/' + page + '" class="mobile-modern-link">&#10022; Modern</a>' +
    '</div>'
  );

  // === TABLE + SIDEBAR ===
  document.write(
    '<table class="layout-table" cellpadding="0" cellspacing="0" border="0"><tr>' +
    '<td class="nav-sidebar"><div class="nav-inner">' +

    '<center>' +
    '<img src="gifs/skull3.gif" alt="*" width="30" height="33"><br>' +
    '<div class="nav-title">~*~ Old Border Shandalar ~*~</div>' +
    '</center>' +

    '<a href="index.html" class="nav-link' + activeClass('index.html') + '"><img src="gifs/nav/house.png" width="16" height="16" alt=""> Home</a>' +
    '<a href="features.html" class="nav-link' + activeClass('features.html') + '"><img src="gifs/nav/star.png" width="16" height="16" alt=""> Features</a>' +
    '<a href="howtoplay.html" class="nav-link' + activeClass('howtoplay.html') + '"><img src="gifs/nav/joystick.png" width="16" height="16" alt=""> How to Play</a>' +
    '<a href="guide.html" class="nav-link' + activeClass('guide.html') + '"><img src="gifs/nav/book_open.png" width="16" height="16" alt=""> Guide</a>' +
    '<a href="precon.html" class="nav-link' + activeClass('precon.html') + '"><img src="gifs/nav/page_white_stack.png" width="16" height="16" alt=""> Precons</a>' +
    '<a href="community.html" class="nav-link' + activeClass('community.html') + '"><img src="gifs/nav/group.png" width="16" height="16" alt=""> Community</a>' +
    '<a href="decks.html" class="nav-link' + activeClass('decks.html') + '"><img src="gifs/nav/table.png" width="16" height="16" alt=""> User Decks</a>' +
    '<a href="changelog.html" class="nav-link' + activeClass('changelog.html') + '"><img src="gifs/nav/script.png" width="16" height="16" alt=""> Changelog</a>' +

    '<hr class="nav-separator">' +

    '<a href="modern/' + page + '" class="nav-link nav-modern-link">&#10022; Modern Site</a>' +

    '<hr class="nav-separator">' +

    '<center>' +
    '<font size="2" color="#666688"><br>' +
    '<img src="gifs/wizard3.gif" alt="*~magic~*" width="80" height="57"><br><br>' +
    '<font color="#8866AA">Visitors:</font><br>' +
    '<span id="visitor-counter">' +
    '<span class="counter-digit" style="font-size:11px;padding:1px 3px">-</span>' +
    '<span class="counter-digit" style="font-size:11px;padding:1px 3px">-</span>' +
    '<span class="counter-digit" style="font-size:11px;padding:1px 3px">-</span>' +
    '<span class="counter-digit" style="font-size:11px;padding:1px 3px">-</span>' +
    '<span class="counter-digit" style="font-size:11px;padding:1px 3px">-</span>' +
    '<span class="counter-digit" style="font-size:11px;padding:1px 3px">-</span>' +
    '</span><br><br>' +
    '<img src="gifs/netscape.gif" alt="Netscape Now!" width="88" height="31" title="Netscape Now!"><br>' +
    '<img src="gifs/besteyes.gif" alt="Best viewed with eyes" width="88" height="31" title="Best Viewed With Eyes"><br>' +
    '<img src="gifs/java.gif" alt="Java" width="88" height="31" title="Get Java">' +
    '<br><br>' +
    '<font size="2" color="#444466">Best viewed at<br>800x600</font>' +
    '</font></center>' +

    '</div></td>'
  );

  // === LIVE VISITOR COUNTER (Firestore document counters/visits) ===
  // Uses the plain REST API so pages don't have to load the Firebase SDK.
  // Project is the same one as in deck-gallery.js; firestore.rules only allows adding 1.
  document.addEventListener('DOMContentLoaded', function() {
    var el = document.getElementById('visitor-counter');
    if (!el) return;

    var docName = 'projects/old-border-shandalar-decks/databases/(default)/documents/counters/visits';
    var api = 'https://firestore.googleapis.com/v1/';
    var counted = sessionStorage.getItem('obs-counted');

    var request = counted
      ? fetch(api + docName)
      : fetch(api + docName.replace('/counters/visits', ':commit'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ writes: [{
            transform: {
              document: docName,
              fieldTransforms: [{ fieldPath: 'count', increment: { integerValue: '1' } }]
            }
          }] })
        });

    request.then(function(r) {
      if (!r.ok) throw new Error('Counter returned HTTP ' + r.status);
      return r.json();
    }).then(function(data) {
      // The write succeeded, so this session is counted even if the answer can't be shown
      if (!counted) sessionStorage.setItem('obs-counted', '1');
      // Firestore sends integers as strings; the commit answer carries the new total
      var value = counted
        ? data.fields.count.integerValue
        : data.writeResults[0].transformResults[0].integerValue;
      if (!/^\d+$/.test(value)) throw new Error('Counter returned no count');
      var digits = value.padStart(6, '0').split('');
      var spans = el.querySelectorAll('.counter-digit');
      for (var i = 0; i < spans.length; i++) {
        spans[i].textContent = digits[i] || '0';
      }
    }).catch(function() {
      // Counter down or unusable answer — leave dashes as placeholder
    });
  });

})();
