const { app, BrowserWindow, Menu, ipcMain, dialog, Notification, shell } = require('electron');
const fs = require('fs');
const path = require('path');

// Lock persistent userData folder name so in-place upgrades NEVER lose chats, skills, or IndexedDB
app.setName('SamaAI');

const ALLOWED_AI_ENDPOINTS = new Set([
  'https://api.experientiallabs.ai/v1/chat/completions',
  'https://openrouter.ai/api/v1/chat/completions',
  'https://api.groq.com/openai/v1/chat/completions'
]);

const boundsFile = path.join(app.getPath('userData'), 'window-bounds.json');

function loadBounds() {
  try {
    if (fs.existsSync(boundsFile)) {
      const parsed = JSON.parse(fs.readFileSync(boundsFile, 'utf8'));
      if (parsed && parsed.width >= 480 && parsed.height >= 480) return parsed;
    }
  } catch (e) {}
  return { width: 1280, height: 840 };
}

function saveBounds(win) {
  try {
    if (!win || win.isDestroyed() || win.isMinimized()) return;
    fs.writeFileSync(boundsFile, JSON.stringify(win.getBounds()), 'utf8');
  } catch (e) {}
}

let mainWindow = null;

function createWindow() {
  const bounds = loadBounds();
  mainWindow = new BrowserWindow({
    width: bounds.width,
    height: bounds.height,
    x: bounds.x,
    y: bounds.y,
    minWidth: 360,
    minHeight: 540,
    title: 'سما AI — مدارس سماء عدن الأهلية النموذجية',
    backgroundColor: '#060913',
    icon: path.join(__dirname, '..', 'app', 'assets', 'sama-mascot.png'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false,
      sandbox: true
    }
  });

  mainWindow.loadFile(path.join(__dirname, '..', 'app', 'index.html'));

  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('http://') || url.startsWith('https://')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  let saveTimer = null;
  const scheduleSave = () => {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => saveBounds(mainWindow), 400);
  };
  mainWindow.on('resize', scheduleSave);
  mainWindow.on('move', scheduleSave);
  mainWindow.on('close', () => saveBounds(mainWindow));
}

function buildArabicMenu() {
  const sendAction = (action) => {
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('sama:menu-action', action);
    }
  };

  const template = [
    {
      label: 'ملف',
      submenu: [
        { label: 'محادثة جديدة', accelerator: 'CmdOrCtrl+N', click: () => sendAction('new-chat') },
        { label: 'بحث سريع في المحادثات', accelerator: 'CmdOrCtrl+K', click: () => sendAction('quick-search') },
        { type: 'separator' },
        { label: 'إعدادات المحرك والنسخ الاحتياطي', accelerator: 'CmdOrCtrl+,', click: () => sendAction('open-settings') },
        { type: 'separator' },
        { label: 'إغلاق', role: process.platform === 'darwin' ? 'close' : 'quit' }
      ]
    },
    {
      label: 'تحرير',
      submenu: [
        { label: 'تراجع', role: 'undo' },
        { label: 'إعادة', role: 'redo' },
        { type: 'separator' },
        { label: 'قص', role: 'cut' },
        { label: 'نسخ', role: 'copy' },
        { label: 'لصق', role: 'paste' },
        { label: 'تحديد الكل', role: 'selectAll' }
      ]
    },
    {
      label: 'عرض',
      submenu: [
        { label: 'تبديل الوضع الليلي والنهاري', accelerator: 'CmdOrCtrl+Shift+D', click: () => sendAction('toggle-theme') },
        { label: 'إعادة التحميل', role: 'reload' },
        { type: 'separator' },
        { label: 'تكبير', role: 'zoomIn' },
        { label: 'تصغير', role: 'zoomOut' },
        { label: 'الحجم الافتراضي', role: 'resetZoom' },
        { type: 'separator' },
        { label: 'ملء الشاشة', role: 'togglefullscreen' }
      ]
    },
    {
      label: 'المساعدة',
      submenu: [
        {
          label: 'عن سما AI — مدارس سماء عدن',
          click: () => dialog.showMessageBox(mainWindow, {
            type: 'info',
            title: 'سما AI',
            message: 'سما AI — مساعد المعلم الذكي الشامل',
            detail: 'مدارس سماء عدن الأهلية النموذجية · المنهج اليمني (عدن)\nالإصدار 2.0.0 — يعمل أوفلاين 100%.'
          })
        }
      ]
    }
  ];

  Menu.setApplicationMenu(Menu.buildFromTemplate(template));
}

// Secure IPC: Save exported DOCX / PPTX / HTML / PNG / JSON directly to disk
ipcMain.handle('sama:save-file', async (_event, payload) => {
  try {
    const fileName = String(payload.fileName || 'sama-output.txt').replace(/[\\/:*?"<>|]/g, '_');
    const defaultDir = path.join(app.getPath('documents'), 'SamaAI');
    if (!fs.existsSync(defaultDir)) fs.mkdirSync(defaultDir, { recursive: true });

    const { canceled, filePath } = await dialog.showSaveDialog(mainWindow, {
      title: 'حفظ ملف من سما AI',
      defaultPath: path.join(defaultDir, fileName)
    });
    if (canceled || !filePath) return { ok: false, canceled: true };

    if (payload.encoding === 'base64') {
      fs.writeFileSync(filePath, Buffer.from(String(payload.content || ''), 'base64'));
    } else {
      fs.writeFileSync(filePath, String(payload.content || ''), 'utf8');
    }
    return { ok: true, filePath };
  } catch (err) {
    return { ok: false, error: String(err) };
  }
});

// Secure IPC: Desktop OS Notification
ipcMain.handle('sama:notify', (_event, { title, body }) => {
  try {
    if (Notification.isSupported()) {
      new Notification({ title: title || 'سما AI', body: body || '' }).show();
      return { ok: true };
    }
  } catch (e) {}
  return { ok: false };
});

// Secure IPC: CORS-free Desktop AI proxy with optional process.env.EXPLABS_API_KEY
ipcMain.handle('sama:chat-proxy', async (_event, payload) => {
  try {
    const endpoint = String(payload.endpoint || '');
    if (!ALLOWED_AI_ENDPOINTS.has(endpoint)) {
      return { error: 'Endpoint not allowed' };
    }
    const apiKey = String(payload.apiKey || (payload.provider === 'explabs' ? (process.env.EXPLABS_API_KEY || '') : ''));
    if (!apiKey) return { error: 'Missing API key' };

    const res = await fetch(endpoint, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': 'Bearer ' + apiKey
      },
      body: JSON.stringify({
        model: payload.model,
        messages: payload.messages,
        temperature: 0.7
      })
    });
    return await res.json();
  } catch (err) {
    return { error: String(err) };
  }
});

app.whenReady().then(() => {
  buildArabicMenu();
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
