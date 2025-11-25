import React from 'react';
import { render, fireEvent, waitFor } from '@testing-library/react-native';
import ClinicalQuestionScreen from '../../screens/ClinicalQuestionScreen';

const mockStream = jest.fn();
const mockAbort = jest.fn();

jest.mock('../../utils/streamService', () => {
  return {
    StreamService: jest.fn().mockImplementation(() => {
      return {
        stream: mockStream,
        abort: mockAbort,
      };
    }),
  };
});

describe('ClinicalQuestionScreen E2E', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockStream.mockImplementation((prompt, callbacks) => {
      setTimeout(() => {
        callbacks.onChunk?.({
          type: 'NodeChunk',
          content: {
            nodeName: 'STREAM',
            content: 'This is a test response',
          },
        });
      }, 50);
      
      setTimeout(() => {
        callbacks.onComplete?.();
      }, 100);
      
      return Promise.resolve();
    });
  });

  it('should render input field', () => {
    const { getByTestId } = render(<ClinicalQuestionScreen />);
    const input = getByTestId('question-input');
    expect(input).toBeTruthy();
    expect(input.props.placeholder).toBe('Ask a clinical question...');
  });

  it('should allow user to type a question', () => {
    const { getByTestId } = render(<ClinicalQuestionScreen />);
    const input = getByTestId('question-input');
    
    fireEvent.changeText(input, 'Test question');
    expect(input.props.value).toBe('Test question');
  });

  it('should display question after submission', async () => {
    const { getByTestId, getByText } = render(<ClinicalQuestionScreen />);
    
    const input = getByTestId('question-input');
    fireEvent.changeText(input, 'What is pneumonia?');
    fireEvent(input, 'submitEditing');
    
    await waitFor(
      () => {
        expect(getByText('What is pneumonia?')).toBeTruthy();
      },
      { timeout: 2000 }
    );
  });

  it('should clear input after submission', async () => {
    const { getByTestId } = render(<ClinicalQuestionScreen />);
    
    const input = getByTestId('question-input');
    fireEvent.changeText(input, 'Test question');
    fireEvent(input, 'submitEditing');
    
    await waitFor(
      () => {
        expect(input.props.value).toBe('');
      },
      { timeout: 2000 }
    );
  });

  it('should display error message on stream error', async () => {
    mockStream.mockImplementation((prompt, callbacks) => {
      setTimeout(() => {
        callbacks.onError?.(new Error('Network error'));
      }, 50);
      return Promise.resolve();
    });

    const { getByTestId, getByText } = render(<ClinicalQuestionScreen />);
    
    const input = getByTestId('question-input');
    fireEvent.changeText(input, 'Test');
    fireEvent(input, 'submitEditing');
    
    await waitFor(
      () => {
        expect(getByText('Network error')).toBeTruthy();
      },
      { timeout: 2000 }
    );
  });
});
