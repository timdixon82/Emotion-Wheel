// What's new notice: shown once per app version after an update, never on a
// first ever visit. Stores only the last version seen. No personal data.
(function whatsNewNotice(root) {
  const KEY = 'emotionWheelWhatsNewSeenV1';

  // 'show', 'wait' (the data update box comes first, so try again next load),
  // or 'skip'. First visit: no saved key and no entries; the version is
  // remembered without showing anything.
  function decide({ seen, version, hasEntries, upgradeVisible }) {
    if (seen === version) return 'skip';
    if (upgradeVisible) return 'wait';
    if (seen === null && !hasEntries) return 'remember';
    return 'show';
  }

  function init() {
    const notice = document.getElementById('whatsNewNotice');
    const version = root.EMOTION_WHEEL_VERSION;
    const bullets = root.EMOTION_WHEEL_WHATS_NEW;
    if (!notice || !version || !Array.isArray(bullets) || !bullets.length) return;
    let seen = null;
    try { seen = localStorage.getItem(KEY); } catch (error) { return; }
    const upgrade = document.getElementById('dataUpgradeDialog');
    const hasEntries = typeof logEntries !== 'undefined' && logEntries.length > 0;
    const action = decide({ seen, version, hasEntries, upgradeVisible: Boolean(upgrade && !upgrade.hidden) });
    if (action === 'skip' || action === 'wait') return;
    const save = () => { try { localStorage.setItem(KEY, version); } catch (error) { /* Showing it again next time is harmless. */ } };
    if (action === 'remember') { save(); return; }
    document.getElementById('whatsNewHeading').textContent = `What’s new in version ${version}`;
    const list = document.getElementById('whatsNewList');
    bullets.forEach(text => {
      const li = document.createElement('li');
      li.textContent = text;
      list.appendChild(li);
    });
    notice.hidden = false;
    // One polite announcement on show; focus stays where it is. The key is saved only on dismiss.
    document.getElementById('liveStatus').textContent = `What’s new in version ${version} is at the top of the page.`;
    document.getElementById('whatsNewDismiss').addEventListener('click', () => {
      save();
      notice.hidden = true;
      // Focus goes to the search box, the first control on the page after the notice.
      const search = document.getElementById('searchInput');
      if (search && !search.disabled) search.focus(); else document.getElementById('main-content').focus();
      document.getElementById('liveStatus').textContent = 'What’s new closed.';
    });
  }

  if (typeof module !== 'undefined' && module.exports) module.exports = { decide, KEY };
  if (typeof document !== 'undefined') init();
}(typeof window !== 'undefined' ? window : globalThis));
