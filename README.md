# 🎡 Randomizer Wheel

A beautiful, interactive mobile app for spinning a customizable wheel to randomly select from your options. Built with React Native and Expo.

![Randomizer Wheel](https://img.shields.io/badge/React%20Native-0.76.3-blue?logo=react)
![Expo](https://img.shields.io/badge/Expo-52.0.0-000020?logo=expo)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript)

## ✨ Features

- 🎡 **Animated Spinning Wheel** – Smooth SVG-based wheel with bezier easing and realistic physics
- 🎨 **Colorful Design** – 12 vibrant colors with automatic segment distribution
- ✏️ **Fully Customizable** – Edit question, add/edit/remove options (2-12 options)
- 🎉 **Confetti Celebration** – Animated confetti particles on result reveal
- 📳 **Haptic Feedback** – Tactile feedback for spins, ticks, and results
- 💾 **Save & Load** – Store unlimited wheels locally with AsyncStorage
- 📱 **Cross-Platform** – Works on iOS, Android, and Web
- 🌙 **Dark Theme** – Beautiful dark UI with proper safe area handling

## 📸 Screenshots

<table>
  <tr>
    <td><img src="assets/screenshots/wheel.png" alt="Spinning Wheel" width="250"/></td>
    <td><img src="assets/screenshots/options.png" alt="Options Management" width="250"/></td>
    <td><img src="assets/screenshots/saved.png" alt="Saved Wheels" width="250"/></td>
  </tr>
</table>

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ installed
- **Expo Go** app on your phone (for testing)

### Installation

```bash
# Clone the repository
git clone https://github.com/YOUR_USERNAME/randomizer-wheel.git
cd randomizer-wheel

# Install dependencies
npm install

# Start the development server
npx expo start
```

### Running on Your Device

1. **Expo Go (Easiest)**
   - Install "Expo Go" from App Store / Play Store
   - Scan the QR code shown in terminal
   - App runs instantly on your phone

2. **iOS Simulator (Mac only)**
   ```bash
   npx expo start --ios
   ```

3. **Android Emulator**
   ```bash
   npx expo start --android
   ```

## 📱 Usage

### Basic Flow

1. **Edit Question** – Tap the question text at the top to customize your prompt
2. **Manage Options** – Add, edit, or remove options in the options panel
3. **Spin the Wheel** – Tap the "SPIN!" button to start the animation
4. **View Result** – Watch the confetti celebration and see your random selection
5. **Save Wheels** – Tap "Save" to store your wheel configuration
6. **Load Wheels** – Tap "My Wheels" to browse and load saved wheels

### Features in Detail

**Options Management**
- Add new options using the input field (max 12 options)
- Tap any option to edit it inline
- Tap the × button to remove an option (minimum 2 required)
- Each option gets a unique color from the palette

**Save & Load**
- Save unlimited wheel configurations with custom names
- Update existing wheels by saving again
- Load previously saved wheels instantly
- Delete wheels with confirmation dialog
- Create new blank wheels from the load modal

## 🛠️ Tech Stack

- **React Native** 0.76.3 – Cross-platform mobile framework
- **Expo** 52.0.0 – Development platform and tooling
- **TypeScript** 5.9 – Type-safe JavaScript
- **React Native SVG** 15.8.0 – Vector graphics for the wheel
- **Expo Haptics** 14.0.0 – Tactile feedback
- **AsyncStorage** 2.1.0 – Local data persistence
- **Expo Router** 6.0.19 – File-based navigation

## 📂 Project Structure

```
randomizer-wheel/
├── app/                      # Expo Router screens
│   ├── (tabs)/
│   │   ├── _layout.tsx      # Tab navigation layout
│   │   └── index.tsx        # Main wheel screen
│   ├── _layout.tsx          # Root layout
│   └── modal.tsx            # Example modal screen
├── assets/                   # Images and icons
│   └── images/
│       ├── icon.png         # App icon (1024x1024)
│       ├── splash-icon.png  # Splash screen icon
│       └── favicon.png      # Web favicon
├── components/              # Reusable UI components
│   ├── themed-text.tsx     # Themed text component
│   ├── themed-view.tsx     # Themed view component
│   └── ui/
│       └── icon-symbol.tsx # Icon mapping for tabs
├── constants/               # App constants
│   └── theme.ts            # Color and font definitions
├── hooks/                   # Custom React hooks
│   ├── use-color-scheme.ts # Dark/light mode detection
│   └── use-theme-color.ts  # Theme color hook
├── app.config.ts           # Expo configuration
├── package.json            # Dependencies
├── tsconfig.json           # TypeScript configuration
└── README.md               # This file
```

## 🎨 Customization

### Change Colors

Edit the `COLORS` array in `app/(tabs)/index.tsx`:

```typescript
const COLORS = [
  '#FF6B6B', '#4ECDC4', '#FFE66D', '#95E1D3',
  '#F38181', '#AA96DA', '#FCBAD3', '#A8D8EA',
  '#FF9F43', '#6C5CE7', '#00CEC9', '#FD79A8'
];
```

### Change Default Options

Edit the initial `options` state in `app/(tabs)/index.tsx`:

```typescript
const [options, setOptions] = useState([
  'Your option 1',
  'Your option 2',
  'Your option 3',
  // ... add more
]);
```

### Modify Theme

Edit `constants/theme.ts` to customize colors:

```typescript
export const Colors = {
  light: {
    text: "#11181C",
    background: "#fff",
    tint: "#007AFF",
  },
  dark: {
    text: "#ECEDEE",
    background: "#151718",
    tint: "#fff",
  },
};
```

## 🏗️ Building for Production

### Create Standalone Apps

```bash
# Install EAS CLI
npm install -g eas-cli

# Login to Expo
eas login

# Configure build
eas build:configure

# Build for iOS (requires Apple Developer account)
eas build --platform ios

# Build for Android
eas build --platform android
```

### Build APK for Android (local testing)

```bash
eas build --platform android --profile preview
```

## 🐛 Troubleshooting

**"Unable to resolve module react-native-svg"**
```bash
npm install
# Or install explicitly
npx expo install expo-haptics @react-native-async-storage/async-storage react-native-svg
```

**Wheel not spinning smoothly**
- Ensure `useNativeDriver: true` is set in animations
- Test on a real device (simulators can be laggy)

**Build fails on EAS**
- Check your `app.config.ts` bundle identifiers are unique
- Ensure you have the correct Apple/Google credentials configured

## 📝 License

MIT License - Feel free to use this project for personal or commercial purposes.

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 💡 Ideas for Enhancement

- Add sound effects for spinning and results
- Custom color themes and palettes
- Share results as images to social media
- Animation speed control
- Weighted probabilities for options
- History of past spins
- Multiple wheel types (fortune wheel, decision maker, etc.)

## 🙏 Acknowledgments

Built with ❤️ using React Native and Expo

---

**Enjoy spinning! 🎡**
