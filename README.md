# Bloom - Habit Tracker

**Version: 1.0.0**

A calm, local-first habit tracker built with Electron, React, and TypeScript. Track your habits, build streaks, and level up your productivity in a beautiful desktop application.

## ✨ Features

- 🌱 **Local-first**: All your data stays on your device
- 📊 **Progress tracking**: Visual charts and statistics for your habits  
- 🏆 **Gamification**: XP system and levels to keep you motivated
- 🎨 **Beautiful UI**: Clean, modern interface built with React
- 💾 **File system integration**: Save and load your habit data
- 📱 **Cross-platform**: Works on macOS, Windows, and Linux
- 🔒 **Privacy focused**: No data tracking or external dependencies
- ⚡ **Fast & responsive**: Built with modern web technologies
- 🎯 **Goal tracking**: Set daily time and item goals for each habit
- 📈 **Progress visualization**: 14-day charts showing your consistency
- 🏅 **Achievement system**: Level up as you build streaks

## 🖼️ Screenshots

- Dashboard with habit overview and progress
- Detailed habit view with charts and logging
- Beautiful, motivational interface with 100+ inspirational quotes

## 🛠️ Tech Stack

- **Frontend**: React 18, TypeScript, Tailwind CSS
- **Desktop**: Electron 29
- **Build Tool**: Vite 5
- **Charts**: Recharts
- **Icons**: Lucide React
- **Storage**: LocalStorage + File System Access API

## 🚀 Quick Start

### Prerequisites

- **Node.js** (v16 or higher)
- **npm** or **yarn** package manager

### Installation & Setup

1. **Clone the repository**:
   ```bash
   git clone <your-repo-url>
   cd "Bloom habit"
   ```

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Run in development mode**:
   ```bash
   npm run electron:dev
   ```

This will:
- Start the Vite dev server with hot reload
- Launch the Electron app automatically  
- Enable development tools and debugging

## 📋 Available Scripts

| Script | Description |
|--------|-------------|
| `npm run dev` | Start only the web development server |
| `npm run build` | Build the web app for production |
| `npm run preview` | Preview the production build |
| `npm run electron:dev` | Start the full Electron app in development |
| `npm run dist` | Build and package the app for distribution |

## 🏗️ Building for Production

### Quick Build
```bash
npm run dist
```

### Platform-Specific Builds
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

Output files will be in `dist-electron/`:
- **macOS**: `Bloom-1.0.0.dmg` (installer) and `Bloom-1.0.0-mac.zip` (portable)
- **Windows**: `Bloom Setup 1.0.0.exe` (installer)
- **Linux**: `Bloom-1.0.0.AppImage` (portable)

For detailed build instructions, see [BUILD.md](BUILD.md).

## 📁 Project Structure

```
bloom-habit/
├── components/           # React components
│   ├── Dashboard.tsx    # Main habit dashboard
│   ├── HabitDetail.tsx  # Individual habit view
│   └── Layout.tsx       # App layout wrapper
├── services/            # Business logic
│   └── storage.ts       # Data persistence
├── electron/            # Electron main process
│   ├── main.cjs         # Main process entry
│   └── preload.js       # Preload script
├── build/               # Build assets
│   ├── bloom.icns       # App icon (macOS)
│   └── entitlements.mac.plist
├── types.ts             # TypeScript definitions
├── constants.ts         # App constants
└── App.tsx              # Main React component
```

## 💾 Data Storage

Bloom uses a dual storage system:

1. **LocalStorage**: Default storage for quick access
2. **File System**: Optional external file backup using the File System Access API

Your data includes:
- Habits with goals and metadata
- Daily entries with time/item tracking  
- User statistics and XP progression

## 🎮 How to Use

1. **Create habits**: Click "Add Habit" and choose from 25+ icons
2. **Set goals**: Define daily time and item targets  
3. **Track progress**: Log time spent and items completed
4. **View analytics**: Check your 14-day progress charts
5. **Level up**: Earn XP and advance through levels
6. **Stay motivated**: Enjoy 100+ inspirational quotes

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the LICENSE file for details.

## 🙏 Acknowledgments

- Icons by [Lucide](https://lucide.dev/)
- Charts by [Recharts](https://recharts.org/)
- Built with [Electron](https://electronjs.org/) and [React](https://react.dev/)

---

**Start building better habits today with Bloom!** 🌱
