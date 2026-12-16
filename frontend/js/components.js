// Shared Header + Footer for ALL inner pages (everything except index.html).
// How to use in any page inside /pages:
//   <body data-root="..">
//     <div id="site-header"></div>
//     ... your page content ...
//     <div id="site-footer"></div>
//     <button class="theme-toggle" id="themeToggle"></button>
//     <script src="../js/storage.js"></script>
//     <script src="../js/theme.js"></script>
//     <script src="../js/components.js"></script>
//   </body>
// Set data-active="explore" on <body> to highlight the current link.
(function () {
  window.FitlyLoadingContent = function () {
    return '<svg class="fitly-loading__heart" viewBox="0 0 100 110" aria-hidden="true"><path d="M24 64 C11 52 7 39 11 27 C16 12 29 8 40 13 C49 17 54 26 56 37 C59 19 70 8 82 11 C96 14 101 27 97 40 C92 57 76 69 62 82 C52 91 45 100 42 106" pathLength="1" /></svg><span>Loading…</span>';
  };

  const root = document.body.getAttribute('data-root') || '.';
  const active = document.body.getAttribute('data-active') || '';

  const LINKS = [
    { key: 'home',     label: 'Home',     href: root + '/index.html' },
    { key: 'explore',  label: 'Explore',  href: root + '/pages/explore.html' },
    { key: 'wishlist', label: 'Wishlist', href: root + '/pages/wishlist.html' },
    { key: 'cart',     label: 'Cart',     href: root + '/pages/cart.html' },
    { key: 'manage',   label: 'Manage',   href: root + '/pages/manage.html' }
  ];

  function getActiveUser() {
    return typeof Store === 'undefined' ? null : Store.getCurrentUser();
  }

  function cartCount() {
    try {
      return getActiveUser()
        ? Store.getCart().reduce(function (n, i) { return n + (i.qty || 1); }, 0) : 0;
    } catch (e) { return 0; }
  }

  function headerHTML() {
    const loggedIn = !!getActiveUser();
    const count = cartCount();
    const links = LINKS.map(function (l) {
      const badge = (l.key === 'cart' && count > 0) ? ' <span class="badge">' + count + '</span>' : '';
      return '<li><a href="' + l.href + '"' + (l.key === active ? ' class="active"' : '') + '>' + l.label + badge + '</a></li>';
    }).join('');

    const account = loggedIn
      ? '<a href="' + root + '/pages/profile.html" class="btn btn-ghost' + (active === 'profile' ? ' active' : '') + '">Profile</a>' +
        '<button type="button" class="btn btn-solid" id="logoutBtn">Log out</button>'
      : '<a href="' + root + '/pages/signin.html" class="btn btn-solid">Sign In</a>';

    return '<header class="site-header">' +
             '<a href="' + root + '/index.html" class="site-logo">FITLY</a>' +
             '<button class="nav-toggle" type="button" aria-label="Open navigation menu" aria-expanded="false" aria-controls="siteNavigation"><span></span><span></span><span></span></button>' +
             '<nav class="site-navigation" id="siteNavigation" aria-label="Main navigation"><ul class="site-nav">' + links + '</ul></nav>' +
             '<div class="site-account">' + account + '</div>' +
           '</header>';
  }

  const ICONS = {
    phone: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.6 10.8c1.4 2.8 3.8 5.1 6.6 6.6l2.2-2.2c.3-.3.7-.4 1-.2 1.1.4 2.3.6 3.6.6.6 0 1 .4 1 1V20c0 .6-.4 1-1 1C10.6 21 3 13.4 3 4c0-.6.4-1 1-1h3.5c.6 0 1 .4 1 1 0 1.3.2 2.5.6 3.6.1.3 0 .7-.2 1L6.6 10.8z"/></svg>',
    pin: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M12 2C8.1 2 5 5.1 5 9c0 5.2 7 13 7 13s7-7.8 7-13c0-3.9-3.1-7-7-7zm0 9.5a2.5 2.5 0 110-5 2.5 2.5 0 010 5z"/></svg>',
    linkedin: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M6.9 8.8H3.6V20h3.3V8.8zM5.3 3.5a1.9 1.9 0 100 3.8 1.9 1.9 0 000-3.8zM20.4 13.5c0-3-1.6-4.9-4.2-4.9-1.4 0-2.4.8-2.8 1.5V8.8h-3.2V20h3.3v-6c0-1.6.6-2.6 1.9-2.6 1.3 0 1.8 1 1.8 2.6V20h3.2v-6.5z"/></svg>',
    instagram: '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><rect x="3.5" y="3.5" width="17" height="17" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.2" cy="6.8" r="1" fill="currentColor" stroke="none"/></svg>',
    facebook: '<svg viewBox="0 0 24 24" fill="currentColor"><path d="M13.5 22v-8.2h2.8l.5-3.3h-3.3V8.4c0-.9.4-1.7 1.8-1.7h1.6V3.8s-1.3-.2-2.5-.2c-2.6 0-4.2 1.5-4.2 4.3v2.6H7.4v3.3h2.8V22h3.3z"/></svg>'
  };

  // Footer = exact Figma layout (1280 x 276). Change TEXT only, never positions.
  function footerHTML() {
    return '<footer class="site-footer">' +
      '<div class="footer-top"><div class="footer-inner">' +
        '<a href="' + root + '/index.html" class="footer-logo">FITLY</a>' +
        '<ul class="footer-list footer-col-1">' +
          '<li><a href="' + root + '/index.html">Home</a></li>' +
          '<li><a href="' + root + '/pages/explore.html">Explore</a></li>' +
          '<li><a href="#">About Us</a></li></ul>' +
        '<ul class="footer-list footer-col-2">' +
          '<li><a href="#">Contact Us</a></li>' +
          '<li><a href="#">Size Guide</a></li>' +
          '<li><a href="#">Privacy policy</a></li></ul>' +
        '<div class="footer-contact">' +
          '<h4>Contact Info</h4>' +
          '<p><span class="ico">' + ICONS.phone + '</span>570 055777</p>' +
          '<p><span class="ico">' + ICONS.pin + '</span>Alexandria, Egypt</p></div>' +
        '<ul class="footer-list footer-col-4">' +
          '<li>hello@fitly.com</li>' +
          '<li>support@fitly.com</li>' +
          '<li>orders@fitly.com</li></ul>' +
      '</div></div>' +
      '<div class="footer-bottom"><div class="footer-inner">' +
        '<p class="copyright">© 2026 Fitly. All Rights Reserved.</p>' +
        '<div class="socials">' +
          '<a href="#" aria-label="LinkedIn">' + ICONS.linkedin + '</a>' +
          '<a href="#" aria-label="Instagram">' + ICONS.instagram + '</a>' +
          '<a href="#" aria-label="Facebook">' + ICONS.facebook + '</a>' +
        '</div>' +
      '</div></div>' +
    '</footer>';
  }

  document.addEventListener('DOMContentLoaded', function () {
    const h = document.getElementById('site-header');
    const f = document.getElementById('site-footer');
    if (h) h.innerHTML = headerHTML();
    if (f) f.innerHTML = footerHTML();

    // Cart count in the header comes from the backend cart.
    function updateCartBadge() {
      const link = document.querySelector('.site-nav a[href$="cart.html"]');
      if (!link) return;
      const count = cartCount();
      let badge = link.querySelector('.badge');
      if (count > 0) {
        if (!badge) {
          badge = document.createElement('span');
          badge.className = 'badge';
          link.appendChild(document.createTextNode(' '));
          link.appendChild(badge);
        }
        badge.textContent = count;
      } else if (badge) {
        badge.remove();
      }
    }
    window.addEventListener('fitly:cart', updateCartBadge);
    // The Cart page loads the cart itself.
    if (active !== 'cart' && getActiveUser() && typeof Store.loadCart === 'function') {
      Store.loadCart().catch(function () {});
    }

    const header = h && h.querySelector('.site-header');
    const menuToggle = header && header.querySelector('.nav-toggle');
    const navigation = header && header.querySelector('.site-navigation');
    function closeMenu(returnFocus) {
      if (!header || !menuToggle) return;
      header.classList.remove('is-menu-open');
      menuToggle.setAttribute('aria-expanded', 'false');
      menuToggle.setAttribute('aria-label', 'Open navigation menu');
      if (returnFocus) menuToggle.focus();
    }
    if (menuToggle && navigation) {
      menuToggle.addEventListener('click', function () {
        const isOpen = header.classList.toggle('is-menu-open');
        menuToggle.setAttribute('aria-expanded', String(isOpen));
        menuToggle.setAttribute('aria-label', isOpen ? 'Close navigation menu' : 'Open navigation menu');
      });
      navigation.addEventListener('click', function (event) {
        if (event.target.closest('a')) closeMenu(false);
      });
      document.addEventListener('keydown', function (event) {
        if (event.key === 'Escape' && header.classList.contains('is-menu-open')) closeMenu(true);
      });
      document.addEventListener('click', function (event) {
        if (header.classList.contains('is-menu-open') && !header.contains(event.target)) closeMenu(false);
      });
    }

    const logout = document.getElementById('logoutBtn');
    if (logout) {
      logout.addEventListener('click', function () {
        if (typeof Store !== 'undefined' && typeof Store.logout === 'function') {
          Store.logout();
        }
        window.location.href = root + '/index.html';
      });
    }
  });
})();