import React, { useMemo } from 'react';
import { View, Text, StyleSheet, ActivityIndicator } from 'react-native';
import * as Animatable from 'react-native-animatable';
import { COLORS } from '../constants/colors';

export interface SearchStep {
  text: string;
  isActive?: boolean;
  isCompleted?: boolean;
  info?: string;
  extraInfo?: string;
}

interface SearchProgressProps {
  steps: SearchStep[];
}

const SearchProgress: React.FC<SearchProgressProps> = ({ steps }) => {
  const validSteps = useMemo(() => {
    return steps && steps.length > 0 ? steps : null;
  }, [steps]);

  if (!validSteps) {
    return null;
  }

  return (
    <View style={[styles.container, { backgroundColor: COLORS.surface, borderColor: COLORS.border }]}>
      <Text style={[styles.title, { color: COLORS.text }]}>Search Progress</Text>
      {validSteps.map((step, index) => (
        <Animatable.View
          key={index}
          animation="fadeInLeft"
          duration={300}
          delay={index * 100}
          style={styles.stepContainer}
        >
          <View style={styles.stepContent}>
            {step.isActive && !step.isCompleted && (
              <ActivityIndicator size="small" color={COLORS.primary} style={styles.indicator} />
            )}
            {step.isCompleted && (
              <View style={[styles.checkmark, { backgroundColor: COLORS.primary }]}>
                <Text style={styles.checkmarkText}>✓</Text>
              </View>
            )}
            {!step.isActive && !step.isCompleted && (
              <View style={[styles.circle, { borderColor: COLORS.border }]} />
            )}
            <View style={styles.textContainer}>
              <Text
                style={[
                  styles.stepText,
                  {
                    color: step.isActive
                      ? COLORS.text
                      : step.isCompleted
                      ? COLORS.textSecondary
                      : COLORS.textSecondary,
                    fontWeight: step.isActive ? '600' : '400',
                  },
                ]}
              >
                {step.text}
              </Text>
              {(step.info || step.extraInfo) && (
                <Text style={[styles.extraInfo, { color: COLORS.textSecondary }]}>
                  {step.info || step.extraInfo}
                </Text>
              )}
            </View>
          </View>
        </Animatable.View>
      ))}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    borderRadius: 12,
    marginBottom: 16,
    padding: 16,
    borderWidth: 1,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  stepContainer: {
    marginBottom: 12,
  },
  stepContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
  },
  indicator: {
    marginRight: 12,
    marginTop: 2,
  },
  circle: {
    width: 20,
    height: 20,
    borderRadius: 10,
    borderWidth: 2,
    marginRight: 12,
    marginTop: 2,
  },
  checkmark: {
    width: 20,
    height: 20,
    borderRadius: 10,
    marginRight: 12,
    marginTop: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmarkText: {
    color: '#FFFFFF',
    fontSize: 12,
    fontWeight: 'bold',
  },
  textContainer: {
    flex: 1,
  },
  stepText: {
    fontSize: 14,
    lineHeight: 20,
  },
  extraInfo: {
    fontSize: 12,
    marginTop: 4,
    fontStyle: 'italic',
  },
});

export default SearchProgress;
