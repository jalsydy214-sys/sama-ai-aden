/**
 * سما AI — Native Capacitor & Cross-Platform Feature-Detected Bridge
 * Safely integrates StatusBar, Keyboard, Haptics, Share, Filesystem, and Android Back Button
 * with automatic Web / Legacy Browser fallbacks so older Android & iOS devices never break.
 */
(function (global) {
  function getCap() {
    return (global.Capacitor && global.Capacitor.Plugins) ? global.Capacitor.Plugins : null;
  }

  function getPlatform() {
    if (global.SamaElectron && global.SamaElectron.isElectron) return 'electron';
    try {
      if (global.Capacitor && typeof global.Capacitor.getPlatform === 'function') {
        var p = String(global.Capacitor.getPlatform());
        if (p === 'android' || p === 'ios') return p;
      }
    } catch (e) {}
    if (global.SamaAndroidBridge) return 'android';
    return 'web';
  }

  function isNative() {
    var p = getPlatform();
    return p === 'android' || p === 'ios' || p === 'electron';
  }

  async function notify(title, body) {
    if (global.SamaElectron && typeof global.SamaElectron.notify === 'function') {
      try { return await global.SamaElectron.notify({ title: title, body: body }); } catch (e) {}
    }
    return { ok: false };
  }

  function setStatusBarTheme(isDark) {
    var meta = document.getElementById('metaThemeColor');
    var bg = isDark ? '#0B0E14' : '#F9F8F5';
    if (meta) meta.setAttribute('content', bg);

    var appleBar = document.querySelector('meta[name="apple-mobile-web-app-status-bar-style"]');
    if (appleBar) appleBar.setAttribute('content', isDark ? 'black-translucent' : 'default');

    var plugins = getCap();
    if (plugins && plugins.StatusBar) {
      try {
        plugins.StatusBar.setBackgroundColor({ color: bg }).catch(function () {});
        plugins.StatusBar.setStyle({ style: isDark ? 'DARK' : 'LIGHT' }).catch(function () {});
      } catch (e) {}
    }
  }

  function hapticTap(style) {
    var plugins = getCap();
    if (plugins && plugins.Haptics && typeof plugins.Haptics.impact === 'function') {
      try {
        plugins.Haptics.impact({ style: style || 'LIGHT' }).catch(function () {});
        return;
      } catch (e) {}
    }
    if (navigator && typeof navigator.vibrate === 'function') {
      try { navigator.vibrate(8); } catch (e) {}
    }
  }

  async function shareText(opts) {
    var title = opts.title || 'سما AI — مدارس سماء عدن';
    var text = opts.text || '';
    var url = opts.url || '';

    var plugins = getCap();
    if (plugins && plugins.Share && typeof plugins.Share.share === 'function') {
      try {
        await plugins.Share.share({ title: title, text: text, url: url || undefined, dialogTitle: title });
        return { ok: true, method: 'capacitor' };
      } catch (e) {}
    }

    if (navigator && typeof navigator.share === 'function') {
      try {
        await navigator.share({ title: title, text: text, url: url || undefined });
        return { ok: true, method: 'web-share' };
      } catch (e) {}
    }

    // Legacy clipboard fallback
    var full = [title, text, url].filter(Boolean).join('\n\n');
    if (navigator.clipboard && typeof navigator.clipboard.writeText === 'function') {
      try {
        await navigator.clipboard.writeText(full);
        return { ok: true, method: 'clipboard' };
      } catch (e) {}
    }
    try {
      var ta = document.createElement('textarea');
      ta.value = full;
      ta.style.position = 'fixed';
      ta.style.opacity = '0';
      document.body.appendChild(ta);
      ta.focus();
      ta.select();
      document.execCommand('copy');
      ta.remove();
      return { ok: true, method: 'execCommand' };
    } catch (e) {
      return { ok: false, method: 'none' };
    }
  }

  async function saveNativeFile(fileName, mimeType, base64Data, rawUtf8) {
    // 0. Electron Desktop Native Save Dialog
    if (global.SamaElectron && typeof global.SamaElectron.saveFile === 'function') {
      try {
        var eres = await global.SamaElectron.saveFile({
          fileName: fileName,
          encoding: rawUtf8 != null ? 'utf8' : 'base64',
          content: rawUtf8 != null ? rawUtf8 : base64Data
        });
        if (eres && (eres.ok || eres.canceled)) return { ok: true, method: 'electron', canceled: Boolean(eres.canceled) };
      } catch (e) {}
    }

    // 1. Capacitor Filesystem + optional Share sheet
    var plugins = getCap();
    if (plugins && plugins.Filesystem && typeof plugins.Filesystem.writeFile === 'function') {
      try {
        var written = await plugins.Filesystem.writeFile({
          path: 'SamaAI/' + fileName,
          data: base64Data,
          directory: 'DOCUMENTS',
          recursive: true
        });
        if (plugins.Share && typeof plugins.Share.share === 'function' && written && written.uri) {
          plugins.Share.share({ title: fileName, url: written.uri }).catch(function () {});
        }
        return { ok: true, method: 'capacitor-fs', uri: written && written.uri };
      } catch (e) {}
    }

    // 2. Built-in Android WebView APK Bridge
    if (global.SamaAndroidBridge && typeof global.SamaAndroidBridge.saveFileBase64 === 'function') {
      try {
        global.SamaAndroidBridge.saveFileBase64(fileName, mimeType, base64Data);
        return { ok: true, method: 'android-bridge' };
      } catch (e) {}
    }

    return { ok: false, method: 'browser' };
  }

  function initKeyboardAndViewport() {
    var root = document.documentElement;
    function syncVisualHeight() {
      var h = (global.visualViewport && global.visualViewport.height) ? global.visualViewport.height : global.innerHeight;
      if (h && h > 200) {
        root.style.setProperty('--app-height', h + 'px');
      }
    }
    syncVisualHeight();

    if (global.visualViewport) {
      global.visualViewport.addEventListener('resize', syncVisualHeight);
      global.visualViewport.addEventListener('scroll', syncVisualHeight);
    }
    global.addEventListener('resize', syncVisualHeight);

    var plugins = getCap();
    if (plugins && plugins.Keyboard && typeof plugins.Keyboard.addListener === 'function') {
      try {
        plugins.Keyboard.addListener('keyboardWillShow', function (info) {
          document.body.classList.add('keyboard-open');
          if (info && info.keyboardHeight) {
            root.style.setProperty('--keyboard-height', info.keyboardHeight + 'px');
          }
        });
        plugins.Keyboard.addListener('keyboardWillHide', function () {
          document.body.classList.remove('keyboard-open');
          root.style.setProperty('--keyboard-height', '0px');
          syncVisualHeight();
        });
      } catch (e) {}
    }
  }

  function initBackButton(onBackHandler) {
    var plugins = getCap();
    if (plugins && plugins.App && typeof plugins.App.addListener === 'function') {
      try {
        plugins.App.addListener('backButton', function (data) {
          var handled = typeof onBackHandler === 'function' ? onBackHandler() : false;
          if (!handled && data && !data.canGoBack && typeof plugins.App.exitApp === 'function') {
            plugins.App.exitApp();
          }
        });
      } catch (e) {}
    }
  }

  global.SamaNative = {
    getPlatform: getPlatform,
    isNative: isNative,
    notify: notify,
    setStatusBarTheme: setStatusBarTheme,
    hapticTap: hapticTap,
    shareText: shareText,
    saveNativeFile: saveNativeFile,
    initKeyboardAndViewport: initKeyboardAndViewport,
    initBackButton: initBackButton
  };
})(window);
