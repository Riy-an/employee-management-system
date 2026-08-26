const { app, BrowserWindow, ipcMain, desktopCapturer, safeStorage } = require("electron");
const path = require("path");
const fs = require("fs");

let mainWindow;
let storedToken = null;

const tokenFilePath = () => path.join(app.getPath("userData"), "auth_session.enc");

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 440,
    height: 720,
    resizable: false,
    autoHideMenuBar: true,
    title: "Employee Management Agent",
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  const devUrl = "http://localhost:5174";
  const isDev = process.env.NODE_ENV === "development" || !app.isPackaged;

  if (isDev) {
    mainWindow.loadURL(devUrl).catch(() => {
      mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
    });
  } else {
    mainWindow.loadFile(path.join(__dirname, "../dist/index.html"));
  }
}

app.whenReady().then(() => {
  createWindow();

  app.on("activate", () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on("window-all-closed", () => {
  if (process.platform !== "darwin") {
    app.quit();
  }
});

// IPC Handler: Desktop Screen Capture using desktopCapturer
ipcMain.handle("capture-screen", async () => {
  try {
    const sources = await desktopCapturer.getSources({
      types: ["screen"],
      thumbnailSize: { width: 1920, height: 1080 },
    });

    if (!sources || sources.length === 0) {
      throw new Error("No screen source detected.");
    }

    // Capture primary display source
    const primarySource = sources[0];
    const imageJpegBuffer = primarySource.thumbnail.toJPEG(80);

    return {
      success: true,
      base64: imageJpegBuffer.toString("base64"),
      mimeType: "image/jpeg",
    };
  } catch (error) {
    console.error("Screen capture error:", error.message);
    return {
      success: false,
      error: error.message,
    };
  }
});

// Secure Token Storage IPC handlers
ipcMain.handle("save-token", async (_, token) => {
  storedToken = token;
  try {
    const filePath = tokenFilePath();
    if (safeStorage.isEncryptionAvailable()) {
      const encrypted = safeStorage.encryptString(token);
      fs.writeFileSync(filePath, encrypted);
    } else {
      fs.writeFileSync(filePath, Buffer.from(token, "utf-8"));
    }
    return { success: true };
  } catch (err) {
    return { success: false, error: err.message };
  }
});

ipcMain.handle("get-token", async () => {
  if (storedToken) return storedToken;
  try {
    const filePath = tokenFilePath();
    if (!fs.existsSync(filePath)) return null;

    const data = fs.readFileSync(filePath);
    if (safeStorage.isEncryptionAvailable()) {
      storedToken = safeStorage.decryptString(data);
    } else {
      storedToken = data.toString("utf-8");
    }
    return storedToken;
  } catch {
    return null;
  }
});

ipcMain.handle("clear-token", async () => {
  storedToken = null;
  try {
    const filePath = tokenFilePath();
    if (fs.existsSync(filePath)) {
      fs.unlinkSync(filePath);
    }
    return { success: true };
  } catch {
    return { success: false };
  }
});
