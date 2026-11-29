(function showApplicationVersion() {
  const APP_VERSION = '1.11.5';

  function renderVersion() {
    document.querySelectorAll('[data-app-version]').forEach(element => {
      element.textContent = `v${APP_VERSION}`;
    });
  }

  // Plain-language bullets for the What's new notice. Update on every release.
  const WHATS_NEW = [
    'Search results are tidier on phones: each Description button now sits beside its result.',
    'After you choose a search result, focus moves to the first choice in the next step, and the results close.',
    'After you press Record, focus moves to the search box so you can start the next entry.',
    'This What\u2019s new notice appears once after each update.'
  ];

  window.EMOTION_WHEEL_VERSION = APP_VERSION;
  window.EMOTION_WHEEL_WHATS_NEW = WHATS_NEW;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', renderVersion, { once: true });
  } else {
    renderVersion();
  }
}());
