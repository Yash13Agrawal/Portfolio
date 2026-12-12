/* ============================================================
   Yash Agrawal - shared SVG icon set (replaces all emojis)
   Load BEFORE script.js (index.html) and BEFORE admin.js (admin.html):
     <script src="icons.js"></script>
   Usage:
     HTML:  <span data-icon="shield"></span>        (filled on page load)
     JS:    element.innerHTML = icon('shield');
   Line icons, 24x24, drawn with currentColor (they take the text colour).
   ============================================================ */

(() => {
    'use strict';

    const ICONS = {
        /* ---- Portfolio: skills ---- */
        terminal: '<polyline points="4 17 10 11 4 5"/><line x1="12" y1="19" x2="20" y2="19"/>',
        server: '<rect x="3" y="4" width="18" height="7" rx="2"/><rect x="3" y="13" width="18" height="7" rx="2"/><path d="M7 7.5h.01M7 16.5h.01"/>',
        chip: '<rect x="6" y="6" width="12" height="12" rx="2"/><rect x="9.5" y="9.5" width="5" height="5" rx="1"/><path d="M9 2v4M15 2v4M9 18v4M15 18v4M2 9h4M2 15h4M18 9h4M18 15h4"/>',
        database: '<ellipse cx="12" cy="5" rx="8" ry="3"/><path d="M4 5v14c0 1.66 3.58 3 8 3s8-1.34 8-3V5"/><path d="M4 12c0 1.66 3.58 3 8 3s8-1.34 8-3"/>',
        cloud: '<path d="M17.5 19H9a7 7 0 1 1 6.71-9h1.79a4.5 4.5 0 1 1 0 9z"/>',

        code: '<path d="m8 7-5 5 5 5m8-10 5 5-5 5M14 4l-4 16"/>',
        python: '<path fill="currentColor" stroke="none" d="M11.9 2C7.4 2 7 3.5 7 6v1h5v1H5.5C2.9 8 2 10 2 13s1.2 4.4 3.7 4.4H7V15a4 4 0 0 1 4-4h3a2.6 2.6 0 0 0 2.6-2.6V5.6C16.6 3.1 15.7 2 11.9 2Zm-2 2.1a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8Z"/><path fill="currentColor" stroke="none" transform="rotate(180 12 12)" d="M11.9 2C7.4 2 7 3.5 7 6v1h5v1H5.5C2.9 8 2 10 2 13s1.2 4.4 3.7 4.4H7V15a4 4 0 0 1 4-4h3a2.6 2.6 0 0 0 2.6-2.6V5.6C16.6 3.1 15.7 2 11.9 2Zm-2 2.1a.9.9 0 1 1 0 1.8.9.9 0 0 1 0-1.8Z"/>',
        coffee: '<path d="M4 11h13v3a6 6 0 0 1-6 6H9a5 5 0 0 1-5-5zM17 12h2a2 2 0 0 1 0 4h-2M3 22h16M8 8c-3-3 4-3 1-6m4 6c-2-2 3-2 2-5"/>',
        network: '<circle cx="4" cy="6" r="2"/><circle cx="4" cy="18" r="2"/><circle cx="13" cy="12" r="2"/><circle cx="20" cy="5" r="2"/><circle cx="20" cy="19" r="2"/><path d="m6 7 5 4m-5 6 5-4m4-3 4-4m-4 8 4 4"/>',
        chat: '<path d="M21 4H3v13h5v4l5-4h8zM7 9h10m-10 4h6"/>',
        tune: '<path d="M3 6h6m4 0h8M3 12h12m4 0h2M3 18h3m4 0h11"/><circle cx="11" cy="6" r="2"/><circle cx="17" cy="12" r="2"/><circle cx="8" cy="18" r="2"/>',
        layers: '<path d="m12 3 9 5-9 5-9-5 9-5Zm-9 9 9 5 9-5m-18 4 9 5 9-5"/>',
        box: '<path d="m3 7 9-5 9 5v10l-9 5-9-5zm0 0 9 5 9-5m-9 5v10"/>',

        /* ---- Portfolio: projects ---- */
        layout: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M9 21V9"/>',
        pulse: '<polyline points="22 12 18 12 15 21 9 3 6 12 2 12"/>',
        shield: '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
        search: '<circle cx="11" cy="11" r="7"/><path d="M21 21l-4.35-4.35"/>',
        trend: '<polyline points="22 7 13.5 15.5 8.5 10.5 2 17"/><polyline points="16 7 22 7 22 13"/>',
        cap: '<path d="M22 10L12 5 2 10l10 5 10-5z"/><path d="M6 12v5c3 2 9 2 12 0v-5"/>',

        /* ---- Admin: sidebar & stats ---- */
        grid: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
        user: '<circle cx="12" cy="8" r="4"/><path d="M4 21v-1a6 6 0 0 1 6-6h4a6 6 0 0 1 6 6v1"/>',
        folder: '<path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>',
        briefcase: '<rect x="2" y="7" width="20" height="14" rx="2"/><path d="M16 7V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v2"/>',
        award: '<circle cx="12" cy="8" r="5"/><path d="M8.5 12.5L7 22l5-3 5 3-1.5-9.5"/>',
        file: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h6"/>',
        inbox: '<path d="M22 12h-6l-2 3h-4l-2-3H2"/><path d="M5.45 5.11L2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z"/>',
        lock: '<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
        globe: '<circle cx="12" cy="12" r="10"/><path d="M2 12h20"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',

        /* ---- Admin: actions & states ---- */
        eye: '<path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/>',
        eyeOff: '<path d="M17.94 17.94A10.07 10.07 0 0 1 12 19c-6.5 0-10-7-10-7a18.5 18.5 0 0 1 5.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c6.5 0 10 7 10 7a18.5 18.5 0 0 1-2.16 3.19"/><path d="M14.12 14.12a3 3 0 1 1-4.24-4.24"/><path d="M2 2l20 20"/>',
        upload: '<path d="M12 15V3m0 0L8 7m4-4l4 4"/><path d="M4 15v4a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-4"/>',
        edit: '<path d="M12 20h9"/><path d="M16.5 3.5a2.12 2.12 0 0 1 3 3L7 19l-4 1 1-4z"/>',
        trash: '<path d="M3 6h18"/><path d="M8 6V4a1 1 0 0 1 1-1h6a1 1 0 0 1 1 1v2"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/>',
        mail: '<rect x="2" y="4" width="20" height="16" rx="2"/><path d="M22 6l-10 7L2 6"/>',
        check: '<path d="M20 6L9 17l-5-5"/>',
        alert: '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><path d="M12 9v4M12 17h.01"/>',
        close: '<path d="M18 6L6 18M6 6l12 12"/>'
    };

    function icon(name) {
        const paths = Object.prototype.hasOwnProperty.call(ICONS, name) && ICONS[name];
        if (!paths) return '';
        return '<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" ' +
            'stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" focusable="false">' + paths + '</svg>';
    }

    // Fill every element that names an icon, e.g. <span data-icon="shield"></span>
    function fillIcons(root = document) {
        root.querySelectorAll('[data-icon]').forEach((el) => {
            if (!el.dataset.iconDone) {
                el.innerHTML = icon(el.dataset.icon);
                el.dataset.iconDone = '1';
            }
        });
    }

    window.ICONS = ICONS;
    window.icon = icon;
    window.fillIcons = fillIcons;

    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', () => fillIcons());
    } else {
        fillIcons();
    }
})();