import React, { useState, useRef, useEffect, useMemo, useCallback } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  KeyboardAvoidingView,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { StreamService, StreamChunk } from '../utils/streamService';
import { parseTaggedContent } from '../utils/textParser';
import CollapsibleSection from '../components/CollapsibleSection';
import SearchProgress, { SearchStep } from '../components/SearchProgress';
import Markdown from 'react-native-markdown-display';
import * as Animatable from 'react-native-animatable';
import { SafeAreaView } from 'react-native-safe-area-context';
import { COLORS } from '../constants/colors';

const AUTO_SCROLL_TIMEOUT = 100;

const ClinicalQuestionScreen: React.FC = () => {
  const [question, setQuestion] = useState('');
  const [inputText, setInputText] = useState('');
  const [isStreaming, setIsStreaming] = useState(false);
  const [streamedText, setStreamedText] = useState('');
  const [searchSteps, setSearchSteps] = useState<SearchStep[]>([]);
  const [error, setError] = useState<string | null>(null);
  
  const streamServiceRef = useRef<StreamService | null>(null);
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    streamServiceRef.current = new StreamService();
    return () => {
      streamServiceRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    if (streamedText && scrollViewRef.current) {
      const timeout = setTimeout(() => {
        scrollViewRef.current?.scrollToEnd({ animated: true });
      }, AUTO_SCROLL_TIMEOUT);
      return () => clearTimeout(timeout);
    }
  }, [streamedText]);

  const markdownStyles = useMemo(() => ({
    body: {
      color: COLORS.text,
      fontSize: 15,
      lineHeight: 22,
    },
    paragraph: {
      marginBottom: 12,
    },
    strong: {
      fontWeight: 'bold' as const,
      color: COLORS.text,
    },
    em: {
      fontStyle: 'italic' as const,
    },
    link: {
      color: COLORS.primary,
      textDecorationLine: 'underline' as const,
    },
    listItem: {
      marginBottom: 8,
    },
    heading1: {
      fontSize: 20,
      fontWeight: 'bold' as const,
      marginBottom: 12,
      marginTop: 8,
    },
    heading2: {
      fontSize: 18,
      fontWeight: 'bold' as const,
      marginBottom: 10,
      marginTop: 8,
    },
  }), []);

  const handleChunk = useCallback((chunk: StreamChunk) => {
    if (chunk.type === 'STREAM') {
      const newText = typeof chunk.content === 'string' ? chunk.content : '';
      if (newText) {
        setStreamedText((prev) => prev + newText);
      }
    } else if (chunk.type === 'NodeChunk' && chunk.content && typeof chunk.content === 'object') {
      const { nodeName, content } = chunk.content;

      if (nodeName === 'SEARCH_STEPS' && Array.isArray(content)) {
        setSearchSteps(content as SearchStep[]);
      }
    }
  }, []);

  const handleSubmit = useCallback(async () => {
    if (!inputText.trim() || isStreaming) return;

    const query = inputText.trim();
    setQuestion(query);
    setInputText('');
    setStreamedText('');
    setSearchSteps([]);
    setError(null);
    setIsStreaming(true);

    try {
      await streamServiceRef.current?.stream(query, {
        onChunk: handleChunk,
        onError: (err: Error) => {
          setError(err.message);
          setIsStreaming(false);
        },
        onComplete: () => {
          setIsStreaming(false);
        },
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : 'An error occurred');
      setIsStreaming(false);
    }
  }, [inputText, isStreaming, handleChunk]);

  const handleStop = useCallback(() => {
    streamServiceRef.current?.abort();
    setIsStreaming(false);
  }, []);

  const handleClear = useCallback(() => {
    setQuestion('');
    setStreamedText('');
    setSearchSteps([]);
    setError(null);
    streamServiceRef.current?.abort();
    setIsStreaming(false);
  }, []);

  const parsedContent = useMemo(() => {
    if (!question && !streamedText) return null;
    return parseTaggedContent(streamedText);
  }, [question, streamedText]);

  const hasContent = useMemo(() => {
    return parsedContent ? parsedContent.sections.length > 0 || searchSteps.length > 0 : false;
  }, [parsedContent, searchSteps.length]);

  const renderContent = useMemo(() => {
    if (!parsedContent) return null;

    return (
      <View style={styles.contentContainer}>
        {question && (
          <Animatable.View animation="fadeInDown" duration={300} style={styles.questionContainer}>
            <View style={styles.questionHeader}>
              <Text style={[styles.questionText, { color: COLORS.text }]}>{question}</Text>
              <TouchableOpacity onPress={handleClear} style={styles.collapseButton}>
                <Text style={[styles.collapseIcon, { color: COLORS.textSecondary }]}>^</Text>
              </TouchableOpacity>
            </View>
            <View style={[styles.questionTag, { backgroundColor: '#F5F5F5' }]}>
              <View style={[styles.tagIcon, { backgroundColor: '#4A90E2' }]} />
              <Text style={[styles.tagText, { color: COLORS.primary }]}>Vera health</Text>
            </View>
          </Animatable.View>
        )}

        {searchSteps.length > 0 && <SearchProgress steps={searchSteps} />}

        {hasContent && (
          <View style={styles.responseContainer}>
            {parsedContent.sections.map((section, index) => {
              if (section.type === 'tag' && section.tag) {
                return (
                  <CollapsibleSection
                    key={`tag-${index}`}
                    tag={section.tag}
                    content={section.content}
                    defaultExpanded={true}
                  />
                );
              }
              return (
                <View key={`text-${index}`} style={[styles.markdownContainer, { backgroundColor: '#FFFFFF' }]}>
                  <Markdown style={markdownStyles}>{section.content}</Markdown>
                </View>
              );
            })}
          </View>
        )}

        {error && (
          <View style={[styles.errorContainer, { backgroundColor: `${COLORS.error}20` }]}>
            <Text style={[styles.errorText, { color: COLORS.error }]}>{error}</Text>
          </View>
        )}
      </View>
    );
  }, [parsedContent, question, searchSteps, hasContent, error, markdownStyles, handleClear]);

  return (
    <SafeAreaView style={[styles.container, { backgroundColor: COLORS.background }]} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.keyboardView}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        keyboardVerticalOffset={Platform.OS === 'ios' ? 0 : 20}
      >
        <ScrollView
          ref={scrollViewRef}
          style={styles.scrollView}
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {renderContent}
          {isStreaming && !streamedText && !searchSteps.length && (
            <View style={styles.thinkingContainer}>
              <View style={[styles.thinkingIndicator, { backgroundColor: '#F5F5F5' }]}>
                <ActivityIndicator size="small" color={COLORS.primary} />
                <Text style={[styles.thinkingText, { color: COLORS.textSecondary }]}>Thinking...</Text>
              </View>
            </View>
          )}
        </ScrollView>

        <View style={[styles.inputContainer, { backgroundColor: COLORS.surface }]}>
          <TextInput
            testID="question-input"
            style={[styles.input, { backgroundColor: '#F5F5F5', color: COLORS.text }]}
            placeholder="Ask a clinical question..."
            placeholderTextColor={COLORS.textSecondary}
            value={inputText}
            onChangeText={setInputText}
            onSubmitEditing={handleSubmit}
            editable={!isStreaming}
            multiline
          />
          <TouchableOpacity
            style={[styles.submitButton, { backgroundColor: isStreaming ? COLORS.textSecondary : '#000000' }]}
            onPress={handleSubmit}
            disabled={!inputText.trim() || isStreaming}
          >
            {isStreaming ? (
              <ActivityIndicator size="small" color="#FFFFFF" />
            ) : (
              <Text style={styles.submitButtonText}>🎤</Text>
            )}
          </TouchableOpacity>
          {isStreaming && (
            <TouchableOpacity style={styles.waveformButton} onPress={handleStop}>
              <Text style={styles.waveformIcon}>〰</Text>
            </TouchableOpacity>
          )}
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 20,
  },
  contentContainer: {
    flex: 1,
  },
  questionContainer: {
    marginBottom: 20,
  },
  questionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 8,
  },
  questionText: {
    flex: 1,
    fontSize: 18,
    fontWeight: '600',
    lineHeight: 24,
    marginRight: 8,
  },
  collapseButton: {
    padding: 4,
  },
  collapseIcon: {
    fontSize: 16,
    fontWeight: '400',
  },
  questionTag: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 16,
    alignSelf: 'flex-start',
  },
  tagIcon: {
    width: 8,
    height: 8,
    borderRadius: 4,
    marginRight: 6,
  },
  tagText: {
    fontSize: 12,
    fontWeight: '500',
  },
  responseContainer: {
    marginTop: 8,
  },
  markdownContainer: {
    padding: 16,
    borderRadius: 12,
    marginBottom: 16,
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  thinkingContainer: {
    padding: 16,
  },
  thinkingIndicator: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 12,
    borderRadius: 12,
    gap: 12,
  },
  thinkingText: {
    fontSize: 14,
  },
  errorContainer: {
    padding: 16,
    borderRadius: 12,
    marginTop: 16,
  },
  errorText: {
    fontSize: 14,
  },
  inputContainer: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    padding: 12,
    paddingBottom: Platform.OS === 'ios' ? 20 : 12,
    gap: 8,
  },
  input: {
    flex: 1,
    minHeight: 44,
    maxHeight: 100,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 22,
    fontSize: 15,
  },
  submitButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  submitButtonText: {
    color: '#FFFFFF',
    fontSize: 20,
  },
  waveformButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#F5F5F5',
  },
  waveformIcon: {
    fontSize: 20,
    color: '#000000',
  },
});

export default ClinicalQuestionScreen;
