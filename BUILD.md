# Bloom - Production Build Instructions

**Version: 1.0.0**

Complete guide for building and distributing the Bloom habit tracker application.

## 📋 Table of Contents

- [Prerequisites](#prerequisites)
- [Local Development Setup](#local-development-setup)
- [Production Build Process](#production-build-process)
- [macOS Build Instructions](#macos-build-instructions)
- [Cross-Platform Builds](#cross-platform-builds)
- [Icon Configuration](#icon-configuration)
- [Code Signing](#code-signing)
- [Distribution](#distribution)
- [Troubleshooting](#troubleshooting)

## 🔧 Prerequisites

Before building, ensure you have:

### Required Software
- **Node.js** (v16 or higher) - [Download](https://nodejs.org/)
- **npm** or **yarn** package manager (included with Node.js)
- **Git** for version control

### Platform-Specific Requirements

#### macOS
- **Xcode Command Line Tools**: `xcode-select --install`
- **Apple Developer Account** (for code signing and distribution)

#### Windows
- **Visual Studio Build Tools** or **Visual Studio Community**
- **Windows SDK**

#### Linux
- **Build essential packages**: `sudo apt-get install build-essential`

## 🏃 Local Development Setup

### 1. Clone and Setup
```bash
# Clone the repository
git clone <your-repo-url>
cd "Bloom habit"

# Install dependencies
npm install
```

### 2. Development Commands
```bash
# Start development server (web only)
npm run dev

# Start full Electron app in development
npm run electron:dev

# Build web app for production
npm run build

# Preview production build
npm run preview
```

### 3. Verify Setup
The development server should start on `http://localhost:5173` and the Electron app should launch automatically.

## 🏗️ Production Build Process

### Complete Build Workflow

1. **Clean previous builds** (optional):
   ```bash
   rm -rf dist/ dist-electron/
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Build web application**:
   ```bash
   npm run build
   ```
   - Compiles TypeScript
   - Bundles React app with Vite
   - Optimizes for production
   - Output: `dist/` directory

4. **Build Electron application**:
   ```bash
   npm run dist
   ```
   - Packages Electron app
   - Creates installers and distributables
   - Output: `dist-electron/` directory

## 🍎 macOS Build Instructions

### Standard macOS Build
```bash
# Complete build for macOS
npm run build && npm run dist

# Or build web app and package separately
npm run build
npx electron-builder --mac
```

### Platform-Specific Builds
```bash
# Universal build (Intel + Apple Silicon)
npx electron-builder --mac --universal

# Intel only
npx electron-builder --mac --x64

# Apple Silicon only  
npx electron-builder --mac --arm64

# Both architectures separately
npx electron-builder --mac --x64 --arm64
```

### Output Files (macOS)
```
dist-electron/
├── Bloom-1.0.0.dmg              # DMG installer (recommended)
├── Bloom-1.0.0-mac.zip          # Portable ZIP archive
├── Bloom-1.0.0-arm64-mac.zip    # Apple Silicon specific
└── Bloom-1.0.0-x64-mac.zip      # Intel specific
```

### Installing the Built App
1. **DMG Method** (recommended):
   - Double-click `Bloom-1.0.0.dmg`
   - Drag Bloom to Applications folder
   - Launch from Applications

2. **ZIP Method**:
   - Extract `Bloom-1.0.0-mac.zip`
   - Move `Bloom.app` to Applications folder
   - Launch from Applications

## 🌍 Cross-Platform Builds

### Build for All Platforms
```bash
# Build for macOS, Windows, and Linux
npm run build
npx electron-builder --mac --win --linux
```

### Individual Platform Builds
```bash
# Windows
npx electron-builder --win

# Linux
npx electron-builder --linux

# Specific Windows targets
npx electron-builder --win --x64
npx electron-builder --win --ia32

# Specific Linux targets  
npx electron-builder --linux --x64
```

### Platform-Specific Outputs

#### Windows
```
dist-electron/
├── Bloom Setup 1.0.0.exe        # NSIS installer
└── Bloom-1.0.0-win.zip          # Portable version
```

#### Linux
```
dist-electron/
├── Bloom-1.0.0.AppImage          # Portable AppImage
├── Bloom-1.0.0.deb              # Debian package
└── Bloom-1.0.0.rpm              # RedHat package
```

## 🎨 Icon Configuration

### Current Setup
The app uses `build/bloom.icns` for macOS. This is already configured in:
- `package.json` build config
- `electron/main.cjs` window settings

### Adding Icons for Other Platforms

1. **Windows**: Add `build/bloom.ico` (256x256 minimum)
2. **Linux**: Add `build/bloom.png` (512x512 minimum)

### Icon Creation Tools
- **Online converters**: cloudconvert.com, iconverticons.com
- **macOS**: Use Preview or Sketch
- **Cross-platform**: GIMP, Photoshop, or online tools

## 🔐 Code Signing

### macOS Code Signing

#### Prerequisites
- Apple Developer Account ($99/year)
- Developer ID Application certificate
- Proper entitlements file (already included)

#### Setup
1. **Install certificate** in Keychain Access
2. **Update package.json**:
   ```json
   {
     "build": {
       "mac": {
         "identity": "Developer ID Application: Your Name (TEAM_ID)",
         "hardenedRuntime": true,
         "entitlementsInherit": "build/entitlements.mac.plist"
       }
     }
   }
   ```

#### Build with Signing
```bash
# Build and sign automatically
npm run dist

# Or specify identity
npx electron-builder --mac --publish never -c.mac.identity="Your Identity"
```

### Windows Code Signing

#### Setup
1. **Obtain code signing certificate**
2. **Update package.json**:
   ```json
   {
     "build": {
       "win": {
         "certificateFile": "path/to/certificate.p12",
         "certificatePassword": "your_password"
       }
     }
   }
   ```

## 📦 Distribution

### Distribution Channels

#### Direct Distribution
- Share DMG/installer files directly
- Host on your website
- Distribute via cloud storage

#### App Stores
- **macOS**: Mac App Store (requires additional setup)
- **Windows**: Microsoft Store
- **Linux**: Snap Store, Flathub

#### Auto-Updates
Framework is ready for auto-updates. Consider:
- GitHub Releases
- Custom update server
- Electron-updater integration

## 🐛 Troubleshooting

### Common Issues

#### Build Fails
```bash
# Clear caches and reinstall
rm -rf node_modules/ dist/ dist-electron/
npm install
npm run build
```

#### TypeScript Errors
```bash
# Check TypeScript configuration
npx tsc --noEmit
```

#### Icon Not Appearing
1. Verify `build/bloom.icns` exists
2. Check file permissions
3. Rebuild completely: `npm run build && npm run dist`

#### Permission Denied (macOS)
```bash
# Fix permissions
sudo chown -R $(whoami) node_modules/
```

#### Large Bundle Size
- Check included files in `package.json` build config
- Use `npm run build` first to optimize web bundle
- Consider using `--publish never` flag

### Debug Mode
```bash
# Build with debug information
DEBUG=electron-builder npx electron-builder --mac
```

### Performance Optimization
```bash
# Use parallel builds for multiple platforms
npx electron-builder --mac --win --parallel

# Skip code signing for testing
npx electron-builder --mac --publish never -c.mac.identity=null
```

## 📊 Build Statistics

### Typical Build Times
- **Web build**: 10-30 seconds
- **Electron package**: 30-60 seconds  
- **macOS DMG**: 60-120 seconds
- **All platforms**: 3-5 minutes

### Bundle Sizes
- **Web bundle**: ~2-5 MB
- **macOS app**: ~150-200 MB
- **Windows installer**: ~120-150 MB
- **Linux AppImage**: ~130-170 MB

## ✅ Production Checklist

Before building for distribution:

- [ ] Update version in `package.json`
- [ ] Test app thoroughly in development
- [ ] Verify all icons are present
- [ ] Check build configuration in `package.json`
- [ ] Test on target platforms
- [ ] Set up code signing (recommended)
- [ ] Plan distribution strategy
- [ ] Create release notes
- [ ] Test installation process

## 🚀 Quick Commands Reference

```bash
# Development
npm run electron:dev

# Production build
npm run build && npm run dist

# Platform-specific builds  
npx electron-builder --mac      # macOS only
npx electron-builder --win      # Windows only
npx electron-builder --linux    # Linux only

# All platforms
npx electron-builder --mac --win --linux

# Debug build
DEBUG=electron-builder npm run dist
```

Your Bloom habit tracker is now ready for professional distribution! 🌟

1. **Node.js** (v16 or higher) installed
2. **npm** or **yarn** package manager
3. All dependencies installed: `npm install`

## Icon Requirements

**IMPORTANT**: You need to add app icons before building. Create the following files:

### Required Icon Files:
```
build/
├── icon.icns     # macOS icon (512x512 pixels minimum)
├── icon.ico      # Windows icon (256x256 pixels minimum)  
├── icon.png      # Linux icon (512x512 pixels minimum)
└── entitlements.mac.plist  # Already created
```

### How to Create Icons:

1. **Design your icon**: Create a 1024x1024 PNG image with your app icon
2. **Convert to formats**:
   - **macOS (.icns)**: Use online converters like cloudconvert.com or iconverticons.com
   - **Windows (.ico)**: Use online converters or tools like GIMP
   - **Linux (.png)**: Use your 512x512 or 1024x1024 PNG directly

3. **Place files** in the `build/` directory with exact names above

## Build Instructions

### 1. Install Dependencies
```bash
npm install
```

### 2. Build the Web App
```bash
npm run build
```

### 3. Build the Electron App

#### For macOS (DMG + ZIP):
```bash
npm run dist
```

#### For specific platforms:
```bash
# macOS only
npx electron-builder --mac

# Windows only
npx electron-builder --win

# Linux only
npx electron-builder --linux

# All platforms
npx electron-builder --mac --win --linux
```

### 4. Output Location

Built files will be in:
```
dist-electron/
├── Bloom-1.0.0.dmg           # macOS installer
├── Bloom-1.0.0-mac.zip       # macOS portable
├── Bloom Setup 1.0.0.exe     # Windows installer
└── Bloom-1.0.0.AppImage      # Linux portable
```

## Code Signing (Optional but Recommended)

### macOS Code Signing:
1. **Get Apple Developer Certificate**
2. **Add to package.json**:
```json
{
  "build": {
    "mac": {
      "identity": "Developer ID Application: Your Name (TEAM_ID)"
    }
  }
}
```

### Windows Code Signing:
1. **Get Code Signing Certificate**
2. **Add to package.json**:
```json
{
  "build": {
    "win": {
      "certificateFile": "path/to/certificate.p12",
      "certificatePassword": "your_password"
    }
  }
}
```

## Distribution

### macOS:
- **DMG**: Drag-and-drop installer for App Store-style installation
- **ZIP**: Portable version that can be run directly

### Windows:
- **NSIS Installer**: Standard Windows installer with uninstaller

### Linux:
- **AppImage**: Portable executable that runs on most Linux distributions

## Troubleshooting

### Common Issues:

1. **Missing Icons**: Ensure all icon files are present in `build/` directory
2. **Build Fails**: Check that `npm run build` completes successfully first
3. **Permission Errors**: On macOS, you might need to run with sudo for some operations
4. **Large Bundle Size**: The first build includes all dependencies and might be large

### Performance Tips:

1. **Use Universal Builds**: The config builds for both Intel and Apple Silicon Macs
2. **Enable Compression**: Electron-builder automatically compresses the final packages
3. **Tree Shaking**: Vite automatically removes unused code in production builds

## Production Features Added:

✅ **App Metadata**: Proper app name, version, and descriptions  
✅ **Data Persistence**: LocalStorage and File System API support  
✅ **Security**: CSP, navigation restrictions, and secure defaults  
✅ **Menu System**: Native macOS menu with standard shortcuts  
✅ **Single Instance**: Prevents multiple app instances  
✅ **Error Handling**: Graceful error handling and logging  
✅ **Auto Updates**: Framework ready for future auto-update implementation  
✅ **Cross Platform**: Builds for macOS, Windows, and Linux  

## Next Steps:

1. Add your custom app icons
2. Run `npm run dist` to build
3. Test the built app on your target platforms
4. Consider setting up CI/CD for automated builds
5. Plan for app distribution (App Store, direct download, etc.)

Your Bloom habit tracker is now ready for production! 🚀