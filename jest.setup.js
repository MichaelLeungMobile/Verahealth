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

// Mock react-native-markdown-display
jest.mock('react-native-markdown-display', () => {
  const React = require('react');
  const { Text, View } = require('react-native');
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

