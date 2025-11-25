# Vera Health - Clinical Question Assistant

A React Native (Expo) mobile application that provides real-time AI-powered clinical question answering with streaming responses, markdown rendering, and structured content display.

## 🎯 Features

### Core Requirements
- ✅ **Real-time Streaming**: Server-Sent Events (SSE) integration for live response streaming
- ✅ **Markdown Rendering**: Full markdown support with proper formatting
- ✅ **Collapsible Sections**: Automatic detection and rendering of tagged content (`<guideline>`, `<drug>`, etc.)
- ✅ **Cross-platform**: Works seamlessly on both Android and iOS
- ✅ **Responsive UI**: Clean, modern interface matching the design specifications

### Bonus Features
- 🌟 **Search Progress Tracking**: Dynamic display of search steps and progress updates
- 🎨 **Smooth Animations**: Polished animations for content appearance
- 🔄 **Real-time Updates**: Content updates incrementally as it streams
- 🎯 **Error Handling**: Comprehensive error handling with user-friendly messages
- ⏸️ **Stream Control**: Ability to stop streaming mid-request
- 🌓 **Theme Support**: Light/dark theme support (inherited from base app)

## 📱 Screenshots

The app features:
- Question input at the bottom with microphone icon
- Real-time streaming response display
- Collapsible sections for structured content (Guideline Information, Drug Information, etc.)
- Search progress indicators showing active/completed steps
- Clean, minimal design with proper spacing and typography

## 🚀 Getting Started

### Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Expo CLI (installed globally or via npx)
- Expo Go app on your mobile device (for development)
- Android Studio / Xcode (for native builds)

### Installation

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd Verahealth
   ```

2. **Install dependencies**
   ```bash
   npm install
   ```

3. **Start the development server**
   ```bash
   npm start
   ```

4. **Run on your device**
   - **Android**: `npm run android` or scan QR code with Expo Go
   - **iOS**: `npm run ios` or scan QR code with Expo Go

## 🏗️ Project Structure

```
Verahealth/
├── App.tsx                          # Main app component with navigation
├── index.ts                         # Entry point
├── app.json                         # Expo configuration
├── package.json                     # Dependencies
├── tsconfig.json                    # TypeScript configuration
├── contexts/
│   └── ThemeContext.tsx             # Theme management context
├── components/
│   ├── ThemeToggle.tsx              # Theme toggle component
│   ├── CollapsibleSection.tsx      # Collapsible section for tagged content
│   └── SearchProgress.tsx           # Search progress indicator
├── screens/
│   └── ClinicalQuestionScreen.tsx   # Main clinical question screen
└── utils/
    ├── streamService.ts             # SSE streaming service
    └── textParser.ts                # Tagged content parser
```

## 🛠️ Technologies Used

- **React Native**: 0.81.5
- **Expo SDK**: ~54.0.23
- **React Navigation**: Stack navigator for routing
- **TypeScript**: Type-safe development
- **react-native-markdown-display**: Markdown rendering
- **react-native-animatable**: Smooth animations
- **React Native Safe Area Context**: Safe area handling

## 📝 Key Implementation Details

### Server-Sent Events (SSE) Streaming

The app uses a custom `StreamService` class to handle SSE connections:
- Connects to `https://vera-assignment-api.vercel.app/api/stream`
- Parses incoming chunks in real-time
- Handles different node types (STREAM, SEARCH_STEPS, SEARCH_PROGRESS)
- Supports stream cancellation

### Tagged Content Parsing

The `textParser` utility:
- Detects HTML-like tags (`<guideline>`, `<drug>`, etc.)
- Handles incomplete tags during streaming
- Separates tagged content from regular text
- Formats tag names for display

### Collapsible Sections

Each tagged section is rendered as a collapsible card:
- Header with tag name and icon
- Expandable/collapsible content area
- Markdown-formatted content
- Color-coded headers based on tag type

### Search Progress

The search progress component:
- Displays step-by-step progress
- Shows active, completed, and pending states
- Updates dynamically as new steps arrive
- Includes optional extra information

## 🔧 API Configuration

The app connects to:
```
https://vera-assignment-api.vercel.app/api/stream?prompt=your-question-here
```

**Method**: GET  
**Response**: Server-Sent Events (text/event-stream)  
**Format**: JSON chunks with `type` and `content` fields

### Example Response Chunk:
```json
{
  "type": "NodeChunk",
  "content": {
    "nodeName": "STREAM",
    "content": "Partial text here..."
  }
}
```

## 📦 Dependencies

### Core Dependencies
- `expo`: ~54.0.23
- `react`: 19.1.0
- `react-native`: 0.81.5
- `@react-navigation/native`: ^7.1.20
- `@react-navigation/stack`: ^7.6.4

### Additional Dependencies
- `react-native-markdown-display`: Markdown rendering
- `react-native-animatable`: Animations
- `react-native-safe-area-context`: Safe area handling
- `react-native-gesture-handler`: Gesture support
- `expo-haptics`: Haptic feedback

## 🎨 Design Features

- **Clean Interface**: Minimal design with focus on content
- **Responsive Layout**: Adapts to different screen sizes
- **Smooth Animations**: Fade-in and slide animations
- **Color-coded Sections**: Different colors for different tag types
- **Loading States**: Clear indicators during streaming
- **Error Handling**: User-friendly error messages

## 🔄 Available Scripts

- `npm start` - Start Expo development server
- `npm run android` - Run on Android emulator/device
- `npm run ios` - Run on iOS simulator/device
- `npm run web` - Run in web browser
- `npm test` - Run all tests
- `npm run test:watch` - Run tests in watch mode
- `npm run test:coverage` - Run tests with coverage report

## 🧪 Testing

The project includes comprehensive unit and end-to-end tests. See [TESTING.md](./TESTING.md) for detailed information.

### Quick Test Run
```bash
npm test
```

### Test Coverage
```bash
npm run test:coverage
```

## 🧪 Testing

To test the app:
1. Start the development server
2. Open on your device using Expo Go
3. Enter a clinical question (e.g., "Should we really be giving steroids for pneumonia?")
4. Watch the response stream in real-time
5. Interact with collapsible sections
6. Observe search progress updates (if available)

## 📄 License

This project is created for assessment purposes.

## 👤 Author

Created for Vera Health technical assessment.

## 🙏 Acknowledgments

- Expo team for the amazing development platform
- React Navigation for robust navigation solution
- The markdown display library contributors

---

**Note**: Make sure you have a stable internet connection to test the streaming functionality.
