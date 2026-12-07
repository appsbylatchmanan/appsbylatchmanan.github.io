/* Google Tag Manager (GTM-KXF9L2VF) with a cookie choice.
   Nothing is loaded from Google until the visitor presses Accept. The choice is
   kept in this browser only (localStorage "ab-analytics": "granted" or "denied").
   The Google code is Google's own install snippet, run from this file because the
   site's security policy does not allow inline scripts. */
(function () {
  'use strict';
  var GTM_ID = 'GTM-KXF9L2VF';
  var KEY = 'ab-analytics';

  window.dataLayer = window.dataLayer || [];
  function gtag() { window.dataLayer.push(arguments); }
  window.gtag = gtag;
  // Consent Mode: everything is off until the visitor accepts.
  gtag('consent', 'default', {
    analytics_storage: 'denied', ad_storage: 'denied',
    ad_user_data: 'denied', ad_personalization: 'denied'
  });

  function read() { try { return localStorage.getItem(KEY); } catch (e) { return null; } }
  function save(v) { try { localStorage.setItem(KEY, v); } catch (e) { /* private mode: ask again next time */ } }

  var loaded = false;
  function loadGTM() {
    if (loaded) return;
    loaded = true;
    gtag('consent', 'update', { analytics_storage: 'granted' });
    // Google's snippet:
    var s = document.createElement('script');
    s.async = true;
    s.src = 'https://www.googletagmanager.com/gtm.js?id=' + GTM_ID;
    document.head.appendChild(s);
    gtag('js', new Date());
  }

  function clearGoogleCookies() {
    document.cookie.split(';').forEach(function (c) {
      var name = c.split('=')[0].trim();
      if (/^_ga|^_gid|^_gat/.test(name)) {
        document.cookie = name + '=; Max-Age=0; path=/';
        document.cookie = name + '=; Max-Age=0; path=/; domain=' + location.hostname;
      }
    });
  }

  if (read() === 'granted') loadGTM();

  function build() {
    var box = document.createElement('section');
    box.className = 'ab-consent';
    box.setAttribute('aria-labelledby', 'ab-consent-title');
    box.hidden = true;
    var h = document.createElement('h2');
    h.id = 'ab-consent-title';
    h.textContent = 'Your privacy choices';
    var p = document.createElement('p');
    p.appendChild(document.createTextNode('We’d like to use Google Analytics to see how many people visit and which pages help. It uses cookies. Nothing is counted unless you press Accept, and you can change your mind any time on our '));
    var a = document.createElement('a');
    a.href = '/privacy/';
    a.textContent = 'Website privacy';
    p.appendChild(a);
    p.appendChild(document.createTextNode(' page.'));
    var row = document.createElement('div');
    row.className = 'ab-consent__actions';
    var yes = document.createElement('button');
    yes.type = 'button'; yes.className = 'ab-btn'; yes.textContent = 'Accept';
    var no = document.createElement('button');
    no.type = 'button'; no.className = 'ab-btn'; no.textContent = 'Decline';
    row.appendChild(yes); row.appendChild(no);
    box.appendChild(h); box.appendChild(p); box.appendChild(row);
    document.body.appendChild(box);

    function close() { box.hidden = true; updateStatus(); }
    yes.addEventListener('click', function () { save('granted'); loadGTM(); close(); });
    no.addEventListener('click', function () {
      var wasOn = read() === 'granted';
      save('denied');
      clearGoogleCookies();
      if (wasOn) { location.reload(); return; } // stop tags that already started
      close();
    });
    return box;
  }

  function updateStatus() {
    var el = document.getElementById('ab-consent-status');
    if (!el) return;
    var v = read();
    el.textContent = v === 'granted' ? 'Your choice: analytics on.' : v === 'denied' ? 'Your choice: analytics off.' : 'You haven’t chosen yet.';
  }

  document.addEventListener('DOMContentLoaded', function () {
    var box = build();
    if (read() === null) box.hidden = false;
    updateStatus();
    var change = document.getElementById('ab-consent-change');
    if (change) change.addEventListener('click', function () { box.hidden = false; box.querySelector('button').focus(); });
  });
})();
