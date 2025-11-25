// E2E test setup - avoids Expo runtime issues
// Set up globals before any imports
global.__DEV__ = true;

// Mock requestAnimationFrame and cancelAnimationFrame for React Native animations
global.requestAnimationFrame = (callback) => {
  return setTimeout(callback, 0);
};

global.cancelAnimationFrame = (id) => {
  clearTimeout(id);
};

// Mock React Native bridge
global.__fbBatchedBridgeConfig = {
  remoteModuleConfig: [],
};

// NativeModules mock is now below with KeyboardObserver

// Mock TurboModuleRegistry
jest.mock('react-native/Libraries/TurboModule/TurboModuleRegistry', () => ({
  get: jest.fn(() => ({
    getConstants: () => ({}),
  })),
  getEnforcing: jest.fn(() => ({
    getConstants: () => ({}),
  })),
}));

// Mock Dimensions
jest.mock('react-native/Libraries/Utilities/Dimensions', () => ({
  get: jest.fn(() => ({
    width: 375,
    height: 812,
  })),
  addEventListener: jest.fn(),
  removeEventListener: jest.fn(),
}));

// Mock Appearance/NativeAppearance
jest.mock('react-native/Libraries/Utilities/Appearance', () => {
  const mockAppearance = {
    getColorScheme: jest.fn(() => 'light'),
    setColorScheme: jest.fn(),
    addChangeListener: jest.fn(() => ({ remove: jest.fn() })),
    removeChangeListener: jest.fn(),
  };
  return {
    __esModule: true,
    default: mockAppearance,
    ...mockAppearance,
  };
});

// Mock NativeAppearance module
jest.mock('react-native/Libraries/Utilities/NativeAppearance', () => ({
  NativeAppearance: {
    getColorScheme: jest.fn(() => 'light'),
    setColorScheme: jest.fn(),
    addListener: jest.fn(),
    removeListeners: jest.fn(),
  },
}));

// Mock NativeAnimatedHelper
jest.mock('react-native/src/private/animated/NativeAnimatedHelper', () => ({
  API: {
    flushQueue: jest.fn(),
    queueAndExecuteBatchedOperations: jest.fn(),
  },
  shouldUseNativeDriver: jest.fn(() => false),
}));

// Mock PixelRatio - must export as default
jest.mock('react-native/Libraries/Utilities/PixelRatio', () => {
  const PixelRatio = {
    get: () => 2,
    getPixelSizeForLayoutSize: (size) => size * 2,
    roundToNearestPixel: (size) => Math.round(size),
    getFontScale: () => 1,
  };
  return {
    __esModule: true,
    default: PixelRatio,
    ...PixelRatio,
  };
});

// Mock expo modules
jest.mock('expo-haptics', () => ({
  impactAsync: jest.fn(),
  notificationAsync: jest.fn(),
  NotificationFeedbackType: {
    Success: 'success',
    Error: 'error',
    Warning: 'warning',
  },
  ImpactFeedbackStyle: {
    Light: 'light',
    Medium: 'medium',
    Heavy: 'heavy',
  },
}));

// Mock expo-status-bar
jest.mock('expo-status-bar', () => ({
  StatusBar: () => null,
}));

// Mock react-native-markdown-display
jest.mock('react-native-markdown-display', () => {
  const React = require('react');
  const { Text } = require('react-native');
  return ({ children, style }) => {
    return React.createElement(Text, { style }, children);
  };
});

// Mock react-native-animatable
jest.mock('react-native-animatable', () => {
  const React = require('react');
  const { View, Text } = require('react-native');
  
  const createAnimatableComponent = (Component) => {
    return React.forwardRef((props, ref) => {
      const { animation, duration, delay, ...restProps } = props;
      return React.createElement(Component, { ...restProps, ref });
    });
  };

  return {
    View: createAnimatableComponent(View),
    Text: createAnimatableComponent(Text),
    createAnimatableComponent,
  };
});

// Mock react-native-safe-area-context
jest.mock('react-native-safe-area-context', () => {
  const React = require('react');
  const { View } = require('react-native');
  return {
    SafeAreaView: ({ children, ...props }) => React.createElement(View, props, children),
    useSafeAreaInsets: () => ({ top: 0, bottom: 0, left: 0, right: 0 }),
  };
});

// Mock react-native-gesture-handler
jest.mock('react-native-gesture-handler', () => {
  const React = require('react');
  const { ScrollView } = require('react-native');
  return {
    ScrollView: ScrollView,
    GestureHandlerRootView: ({ children }) => children,
  };
});

// Mock NativeModules with required methods including KeyboardObserver
jest.mock('react-native/Libraries/BatchedBridge/NativeModules', () => ({
  NativeModules: {
    DeviceInfo: {
      getConstants: () => ({
        Dimensions: {
          window: { width: 375, height: 812 },
          screen: { width: 375, height: 812 },
        },
      }),
    },
    // Mock Keyboard native module with required methods to prevent NativeEventEmitter warnings
    KeyboardObserver: {
      addListener: jest.fn(() => ({ remove: jest.fn() })),
      removeListeners: jest.fn(),
    },
  },
}));

// Suppress expected console warnings/errors in tests
const originalError = console.error;
const originalWarn = console.warn;

// Filter console.error
console.error = (...args) => {
  const message = args[0]?.toString?.() || '';
  // Suppress react-test-renderer deprecation warnings
  if (message.includes('react-test-renderer is deprecated')) {
    return;
  }
  // Suppress expected Stream error in tests
  if (message.includes('Stream error:')) {
    return;
  }
  originalError.apply(console, args);
};

// Filter console.warn
console.warn = (...args) => {
  const message = args[0]?.toString?.() || '';
  // Suppress NativeEventEmitter warnings
  if (message.includes('NativeEventEmitter') || 
      message.includes('addListener') || 
      message.includes('removeListeners')) {
    return;
  }
  originalWarn.apply(console, args);
};

