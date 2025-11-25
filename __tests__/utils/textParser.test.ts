import { parseTaggedContent, formatTagName } from '../../utils/textParser';

describe('textParser', () => {
  describe('parseTaggedContent', () => {
    it('should parse simple text without tags', () => {
      const text = 'This is simple text';
      const result = parseTaggedContent(text);
      
      expect(result.sections).toHaveLength(1);
      expect(result.sections[0].type).toBe('text');
      expect(result.sections[0].content).toBe('This is simple text');
    });

    it('should parse a single guideline tag', () => {
      const text = '<guideline>Some guideline text here</guideline>';
      const result = parseTaggedContent(text);
      
      expect(result.sections).toHaveLength(1);
      expect(result.sections[0].type).toBe('tag');
      expect(result.sections[0].tag).toBe('guideline');
      expect(result.sections[0].content).toBe('Some guideline text here');
    });

    it('should parse a single drug tag', () => {
      const text = '<drug>Drug A: 10mg daily</drug>';
      const result = parseTaggedContent(text);
      
      expect(result.sections).toHaveLength(1);
      expect(result.sections[0].type).toBe('tag');
      expect(result.sections[0].tag).toBe('drug');
      expect(result.sections[0].content).toBe('Drug A: 10mg daily');
    });

    it('should parse multiple tags', () => {
      const text = '<guideline>Guideline 1</guideline><drug>Drug A</drug><guideline>Guideline 2</guideline>';
      const result = parseTaggedContent(text);
      
      expect(result.sections).toHaveLength(3);
      expect(result.sections[0].tag).toBe('guideline');
      expect(result.sections[1].tag).toBe('drug');
      expect(result.sections[2].tag).toBe('guideline');
    });

    it('should parse text with tags', () => {
      const text = 'Before <guideline>Guideline text</guideline> After';
      const result = parseTaggedContent(text);
      
      expect(result.sections).toHaveLength(3);
      expect(result.sections[0].type).toBe('text');
      expect(result.sections[1].type).toBe('tag');
      expect(result.sections[2].type).toBe('text');
    });

    it('should handle incomplete tags during streaming', () => {
      const text = '<guideline>Some content that is still streaming';
      const result = parseTaggedContent(text);
      
      // Should still parse the incomplete tag
      expect(result.sections.length).toBeGreaterThan(0);
    });

    it('should handle nested content in tags', () => {
      const text = '<guideline>Text with **bold** and *italic*</guideline>';
      const result = parseTaggedContent(text);
      
      expect(result.sections[0].type).toBe('tag');
      expect(result.sections[0].content).toContain('**bold**');
    });

    it('should handle empty tags', () => {
      const text = '<guideline></guideline>';
      const result = parseTaggedContent(text);
      
      expect(result.sections).toHaveLength(1);
      expect(result.sections[0].type).toBe('tag');
      expect(result.sections[0].content).toBe('');
    });
  });

  describe('formatTagName', () => {
    it('should capitalize first letter and lowercase rest', () => {
      expect(formatTagName('guideline')).toBe('Guideline');
      expect(formatTagName('drug')).toBe('Drug');
      expect(formatTagName('GUIDELINE')).toBe('Guideline');
      expect(formatTagName('dRuG')).toBe('Drug');
    });
  });
});

