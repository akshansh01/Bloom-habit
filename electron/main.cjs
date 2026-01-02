const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');

// Better development detection
const isDev = !app.isPackaged || process.env.NODE_ENV === 'development' || process.argv.includes('--dev');

// Set app metadata
app.setName('Bloom');
app.setVersion('1.0.0');

let mainWindow;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1200,
    height: 800,
    minWidth: 800,
    minHeight: 600,
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      enableRemoteModule: false,
      preload: path.join(__dirname, 'preload.js'),
      // Development settings for better reload behavior
      webSecurity: isDev ? false : true,
    },
    // Window settings
    titleBarStyle: process.platform === 'darwin' ? 'hiddenInset' : 'default',
    show: false, // Don't show until ready-to-show
    icon: process.platform === 'darwin' 
      ? path.join(__dirname, '../build/bloom.icns')
      : path.join(__dirname, '../build/bloom.png'),
    title: 'Bloom - Habit Tracker'
  });

  // Load the app
  const startUrl = isDev 
    ? 'http://localhost:5173' 
    : `file://${path.join(__dirname, '../dist/index.html')}`;
    
  console.log('isDev:', isDev);
  console.log('Loading URL:', startUrl);
  
  mainWindow.loadURL(startUrl).catch(err => {
    console.error('Failed to load URL:', err);
    // Fallback to localhost if file loading fails
    if (!isDev) {
      console.log('Trying localhost fallback...');
      mainWindow.loadURL('http://localhost:5173');
    }
  });

  // Show window when ready to prevent visual flash
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Development settings
  if (isDev) {
    // Open DevTools in development
    mainWindow.webContents.openDevTools();
    
    // Disable caching in development
    mainWindow.webContents.session.clearStorageData({
      storages: ['appcache', 'cookies', 'filesystem', 'indexdb', 'localstorage', 'shadercache', 'websql', 'serviceworkers', 'cachestorage']
    });

    // Reload on file changes (if you have a file watcher)
    mainWindow.webContents.on('did-finish-load', () => {
      // Force reload CSS and JS
      mainWindow.webContents.insertCSS('');
    });

    // Enable live reload - reload when the renderer process crashes or becomes unresponsive
    mainWindow.webContents.on('unresponsive', () => {
      console.log('Window became unresponsive, reloading...');
      mainWindow.reload();
    });
  } else {
    // Production settings
    mainWindow.setMenuBarVisibility(false);
    
    // Prevent external navigation in production
    mainWindow.webContents.on('will-navigate', (event) => {
      event.preventDefault();
    });
  }

  mainWindow.on('closed', () => {
    mainWindow = null;
  });

  // Set application menu
  createMenu();
}

function createMenu() {
  if (process.platform === 'darwin') {
    const template = [
      {
        label: 'Bloom',
        submenu: [
          { label: 'About Bloom', role: 'about' },
          { type: 'separator' },
          { label: 'Hide Bloom', accelerator: 'Command+H', role: 'hide' },
          { label: 'Hide Others', accelerator: 'Command+Shift+H', role: 'hideothers' },
          { label: 'Show All', role: 'unhide' },
          { type: 'separator' },
          { label: 'Quit Bloom', accelerator: 'Command+Q', click: () => app.quit() }
        ]
      },
      {
        label: 'Edit',
        submenu: [
          { label: 'Undo', accelerator: 'CmdOrCtrl+Z', role: 'undo' },
          { label: 'Redo', accelerator: 'Shift+CmdOrCtrl+Z', role: 'redo' },
          { type: 'separator' },
          { label: 'Cut', accelerator: 'CmdOrCtrl+X', role: 'cut' },
          { label: 'Copy', accelerator: 'CmdOrCtrl+C', role: 'copy' },
          { label: 'Paste', accelerator: 'CmdOrCtrl+V', role: 'paste' }
        ]
      },
      {
        label: 'View',
        submenu: [
          { label: 'Reload', accelerator: 'CmdOrCtrl+R', click: () => mainWindow.reload() },
          { label: 'Force Reload', accelerator: 'CmdOrCtrl+Shift+R', click: () => mainWindow.webContents.reloadIgnoringCache() },
          { label: 'Toggle Developer Tools', accelerator: 'F12', click: () => mainWindow.webContents.toggleDevTools() },
          { type: 'separator' },
          { label: 'Actual Size', accelerator: 'CmdOrCtrl+0', role: 'resetzoom' },
          { label: 'Zoom In', accelerator: 'CmdOrCtrl+Plus', role: 'zoomin' },
          { label: 'Zoom Out', accelerator: 'CmdOrCtrl+-', role: 'zoomout' },
          { type: 'separator' },
          { label: 'Toggle Fullscreen', accelerator: 'Ctrl+Command+F', role: 'togglefullscreen' }
        ]
      },
      {
        label: 'Window',
        submenu: [
          { label: 'Minimize', accelerator: 'CmdOrCtrl+M', role: 'minimize' },
          { label: 'Close', accelerator: 'CmdOrCtrl+W', role: 'close' }
        ]
      }
    ];
    Menu.setApplicationMenu(Menu.buildFromTemplate(template));
  } else {
    // For Windows/Linux
    Menu.setApplicationMenu(null);
  }
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

// Security: Prevent new window creation and navigation
app.on('web-contents-created', (event, contents) => {
  contents.on('new-window', (event, navigationUrl) => {
    event.preventDefault();
    console.log('Prevented new window: ', navigationUrl);
  });

  contents.on('will-navigate', (event, navigationUrl) => {
    const parsedUrl = new URL(navigationUrl);
    
    if (parsedUrl.origin !== 'http://localhost:5173' && !navigationUrl.startsWith('file://')) {
      event.preventDefault();
      console.log('Prevented navigation to: ', navigationUrl);
    }
  });
});

// Handle protocol for production
if (!isDev) {
  app.setAsDefaultProtocolClient('bloom');
}

// Error handling
process.on('uncaughtException', (error) => {
  console.error('Uncaught Exception:', error);
});

process.on('unhandledRejection', (reason, promise) => {
  console.error('Unhandled Rejection at:', promise, 'reason:', reason);
});

// Prevent multiple instances
const gotTheLock = app.requestSingleInstanceLock();

if (!gotTheLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    // Someone tried to run a second instance, focus our window instead
    if (mainWindow) {
      if (mainWindow.isMinimized()) mainWindow.restore();
      mainWindow.focus();
    }
  });
}
