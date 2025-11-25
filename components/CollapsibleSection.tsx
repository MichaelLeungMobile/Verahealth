import React, { useState, useMemo } from 'react';
import { View, Text, TouchableOpacity, StyleSheet } from 'react-native';
import Markdown from 'react-native-markdown-display';
import * as Animatable from 'react-native-animatable';
import { formatTagName } from '../utils/textParser';
import { COLORS } from '../constants/colors';

interface CollapsibleSectionProps {
  tag: string;
  content: string;
  defaultExpanded?: boolean;
}

const TAG_COLORS: Record<string, { bg: string; text: string; icon: string }> = {
  guideline: { bg: '#E3F2FD', text: '#1976D2', icon: '#1976D2' },
  drug: { bg: '#E3F2FD', text: '#1976D2', icon: '#1976D2' },
  default: { bg: '#F5F5F5', text: '#666666', icon: '#666666' },
};

const CollapsibleSection: React.FC<CollapsibleSectionProps> = ({
  tag,
  content,
  defaultExpanded = true,
}) => {
  const [isExpanded, setIsExpanded] = useState(defaultExpanded);

  const tagName = useMemo(() => formatTagName(tag), [tag]);
  const tagStyle = useMemo(() => TAG_COLORS[tag.toLowerCase()] || TAG_COLORS.default, [tag]);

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
  }), []);

  return (
    <View style={[styles.container, { backgroundColor: COLORS.surface }]}>
      <TouchableOpacity
        style={[styles.header, { backgroundColor: tagStyle.bg }]}
        onPress={() => setIsExpanded(!isExpanded)}
        activeOpacity={0.7}
      >
        <View style={styles.headerLeft}>
          <View style={[styles.iconContainer, { backgroundColor: tagStyle.icon }]}>
            <View style={styles.iconPill} />
          </View>
          <Text style={[styles.headerText, { color: tagStyle.text }]}>
            {tagName} Information
          </Text>
        </View>
        <View style={styles.caretContainer}>
          <Text style={[styles.caret, { color: tagStyle.text }]}>
            {isExpanded ? '^' : 'v'}
          </Text>
        </View>
      </TouchableOpacity>

      {isExpanded && (
        <Animatable.View animation="fadeIn" duration={200} style={styles.contentContainer}>
          <Markdown style={markdownStyles}>{content}</Markdown>
        </Animatable.View>
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    marginBottom: 16,
    borderWidth: 0,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
    elevation: 1,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 16,
  },
  headerLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconContainer: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconPill: {
    width: 12,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#FFFFFF',
  },
  headerText: {
    fontSize: 16,
    fontWeight: '600',
    flex: 1,
  },
  caretContainer: {
    marginLeft: 8,
  },
  caret: {
    fontSize: 12,
    fontWeight: 'bold',
  },
  contentContainer: {
    padding: 16,
    paddingTop: 12,
    backgroundColor: '#FFFFFF',
  },
});

export default CollapsibleSection;
