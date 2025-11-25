export interface TaggedSection {
  tag: string;
  content: string;
  startIndex: number;
  endIndex: number;
}

export interface ParsedContent {
  sections: Array<{
    type: 'tag' | 'text';
    tag?: string;
    content: string;
  }>;
}

const COMPLETE_TAG_REGEX = /<(\w+)>(.*?)<\/\1>/gs;

export function parseTaggedContent(text: string): ParsedContent {
  const sections: ParsedContent['sections'] = [];
  
  const completeTagRegex = new RegExp(COMPLETE_TAG_REGEX.source, COMPLETE_TAG_REGEX.flags);
  const openTagRegex = /<(\w+)>/g;
  const closeTagRegex = /<\/(\w+)>/g;
  
  const completeTags: Array<{ start: number; end: number; tag: string; content: string }> = [];
  let match: RegExpExecArray | null;
  
  while ((match = completeTagRegex.exec(text)) !== null) {
    completeTags.push({
      start: match.index,
      end: match.index + match[0].length,
      tag: match[1],
      content: match[2],
    });
  }
  
  const openTags: Array<{ start: number; tag: string }> = [];
  openTagRegex.lastIndex = 0;
  while ((match = openTagRegex.exec(text)) !== null) {
    const tagName = match[1];
    const tagStart = match.index + match[0].length;
    const matchIndex = match.index;
    
    const isComplete = completeTags.some(
      (ct) => ct.start === matchIndex && ct.tag === tagName
    );
    
    if (!isComplete) {
      closeTagRegex.lastIndex = tagStart;
      const closeMatch = closeTagRegex.exec(text);
      
      if (!closeMatch || closeMatch[1] !== tagName) {
        openTags.push({
          start: match.index,
          tag: tagName,
        });
      }
    }
  }
  
  const allTagPositions = [
    ...completeTags.map((ct) => ({ ...ct, type: 'complete' as const })),
    ...openTags.map((ot) => ({ ...ot, end: text.length, content: '', type: 'incomplete' as const })),
  ].sort((a, b) => a.start - b.start);
  
  let lastIndex = 0;
  
  for (const tagPos of allTagPositions) {
    if (tagPos.start > lastIndex) {
      const textBefore = text.substring(lastIndex, tagPos.start);
      if (textBefore.trim()) {
        sections.push({
          type: 'text',
          content: textBefore,
        });
      }
    }
    
    if (tagPos.type === 'incomplete') {
      const contentStart = tagPos.start + `<${tagPos.tag}>`.length;
      const content = text.substring(contentStart, tagPos.end);
      sections.push({
        type: 'tag',
        tag: tagPos.tag,
        content: content,
      });
    } else {
      sections.push({
        type: 'tag',
        tag: tagPos.tag,
        content: tagPos.content,
      });
    }
    
    lastIndex = tagPos.end;
  }
  
  if (lastIndex < text.length) {
    const textAfter = text.substring(lastIndex);
    if (textAfter.trim()) {
      sections.push({
        type: 'text',
        content: textAfter,
      });
    }
  }
  
  if (sections.length === 0) {
    sections.push({
      type: 'text',
      content: text,
    });
  }
  
  return { sections };
}

export function formatTagName(tag: string): string {
  return tag.charAt(0).toUpperCase() + tag.slice(1).toLowerCase();
}
