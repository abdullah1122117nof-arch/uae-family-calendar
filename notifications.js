(function () {
  'use strict';
  var ICON = './noor-calendar-180-v2.png';
  var lastFired = 0;

  function showToast(msg) {
    var el = document.getElementById('waqt-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'waqt-toast';
      el.style.cssText = 'position:fixed;left:50%;bottom:24px;transform:translateX(-50%);background:#111827;color:#fff;padding:12px 18px;border-radius:999px;font:600 14px system-ui,sans-serif;z-index:999999;box-shadow:0 8px 24px rgba(0,0,0,.35);max-width:90vw;text-align:center';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.style.opacity = '1';
    clearTimeout(el._t);
    el._t = setTimeout(function () { el.style.opacity = '0'; }, 3500);
  }

  function deliver(title) {
    var now = Date.now();
    if (now - lastFired < 1200) return; // prevent double fire
    lastFired = now;

    var label = (title || 'New schedule').toString().trim() || 'New schedule';
    var body = 'Your schedule "' + label + '" has been added.';

    if (!('Notification' in window)) { showToast(body); return; }

    if (Notification.permission === 'granted') {
      if ('serviceWorker' in navigator) {
        navigator.serviceWorker.ready.then(function (reg) {
          if (reg && reg.showNotification) {
            reg.showNotification('WAQT — Schedule added', { body: body, icon: ICON });
          } else {
            new Notification('WAQT — Schedule added', { body: body, icon: ICON });
          }
        }).catch(function () { showToast(body); });
      } else {
        try { new Notification('WAQT — Schedule added', { body: body, icon: ICON }); }
        catch (e) { showToast(body); }
      }
    } else {
      showToast(body);
      if (Notification.permission === 'default') Notification.requestPermission();
    }
  }

  // 1. Ask permission on any tap/click
  document.addEventListener('click', function () {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, true);

  // 2. Hook ALL localStorage writes (no key-name guessing)
  if (window.Storage) {
    var origSet = Storage.prototype.setItem;
    Storage.prototype.setItem = function (key, value) {
      var oldVal = null;
      try { oldVal = this.getItem(key); } catch (e) {}
      var res = origSet.apply(this, arguments);

      try {
        var nw = JSON.parse(value);
        var old = oldVal ? JSON.parse(oldVal) : null;

        var nwArr = Array.isArray(nw) ? nw : (nw && Array.isArray(nw.schedules) ? nw.schedules : null);
        var oldArr = Array.isArray(old) ? old : (old && Array.isArray(old.schedules) ? old.schedules : null);

        var grew = nwArr && oldArr && nwArr.length > oldArr.length;
        var addedKey = /sched|event|plan|waqt|cal|task|remind|family|item|data/i.test(key) && oldVal !== value;

        if (grew || addedKey) {
          var src = nwArr && nwArr.length ? nwArr[nwArr.length - 1] : nw;
          var title = (src && (src.title || src.name || src.label || src.text || src.event)) || 'New schedule';
          setTimeout(function () { deliver(title); }, 50);
        }
      } catch (e) {}
      return res;
    };
  }

  // 3. Backup: catch Save / Add button clicks directly
  document.addEventListener('click', function (e) {
    var btn = e.target && e.target.closest ? e.target.closest('button, [role="button"], input[type="submit"]') : null;
    if (!btn) return;
    var txt = ((btn.id || '') + ' ' + (btn.className || '') + ' ' + (btn.textContent || '')).toLowerCase();
    if (/save|add|submit|حفظ|إضافة|أضف|اضف/.test(txt)) {
      setTimeout(function () {
        var input = document.querySelector('input[type="text"], input:not([type])');
        var title = input && input.value ? input.value : 'New schedule';
        deliver(title);
      }, 150);
    }
  }, true);
})();
