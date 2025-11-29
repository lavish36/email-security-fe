import React from 'react';
import { Typography, Box, List, ListItem, ListItemText } from '@mui/material';

/**
 * Renders markdown text with proper formatting
 * Supports: headers (###, ##, #), bold (**text**), lists (- item), and line breaks
 */
const MarkdownText = ({ text, variant = 'body2' }) => {
  if (!text) return null;

  const parseMarkdown = (text) => {
    const lines = text.split('\n');
    const elements = [];
    let currentList = [];
    let key = 0;

    const flushList = () => {
      if (currentList.length > 0) {
        elements.push(
          <List key={`list-${key++}`} dense sx={{ pl: 2, mb: 1 }}>
            {currentList.map((item, idx) => (
              <ListItem key={idx} sx={{ py: 0, pl: 0 }}>
                <ListItemText
                  primary={item}
                  primaryTypographyProps={{ variant, component: 'span' }}
                  sx={{ m: 0 }}
                />
              </ListItem>
            ))}
          </List>
        );
        currentList = [];
      }
    };

    lines.forEach((line, index) => {
      const trimmed = line.trim();
      
      // Empty line - flush list and add spacing
      if (!trimmed) {
        flushList();
        if (index < lines.length - 1) {
          elements.push(<Box key={`spacer-${key++}`} sx={{ mb: 1.5 }} />);
        }
        return;
      }

      // Header level 3 (###)
      if (trimmed.startsWith('### ')) {
        flushList();
        const content = trimmed.substring(4);
        elements.push(
          <Typography
            key={`h3-${key++}`}
            variant="h6"
            sx={{ fontWeight: 600, mb: 1, mt: index > 0 ? 2 : 0 }}
          >
            {parseInlineMarkdown(content)}
          </Typography>
        );
        return;
      }

      // Header level 2 (##)
      if (trimmed.startsWith('## ')) {
        flushList();
        const content = trimmed.substring(3);
        elements.push(
          <Typography
            key={`h2-${key++}`}
            variant="h5"
            sx={{ fontWeight: 600, mb: 1, mt: index > 0 ? 2.5 : 0 }}
          >
            {parseInlineMarkdown(content)}
          </Typography>
        );
        return;
      }

      // Header level 1 (#)
      if (trimmed.startsWith('# ')) {
        flushList();
        const content = trimmed.substring(2);
        elements.push(
          <Typography
            key={`h1-${key++}`}
            variant="h4"
            sx={{ fontWeight: 600, mb: 1, mt: index > 0 ? 3 : 0 }}
          >
            {parseInlineMarkdown(content)}
          </Typography>
        );
        return;
      }

      // List item (- or *)
      if (trimmed.match(/^[-*]\s+/)) {
        const content = trimmed.replace(/^[-*]\s+/, '');
        currentList.push(parseInlineMarkdown(content));
        return;
      }

      // Regular paragraph
      flushList();
      elements.push(
        <Typography
          key={`p-${key++}`}
          variant={variant}
          sx={{ mb: 1, lineHeight: 1.7 }}
        >
          {parseInlineMarkdown(trimmed)}
        </Typography>
      );
    });

    // Flush any remaining list
    flushList();

    return elements;
  };

  const parseInlineMarkdown = (text) => {
    const parts = [];
    let currentIndex = 0;
    let key = 0;

    // Match bold text (**text**)
    const boldRegex = /\*\*([^*]+)\*\*/g;
    let match;

    while ((match = boldRegex.exec(text)) !== null) {
      // Add text before the match
      if (match.index > currentIndex) {
        parts.push(text.substring(currentIndex, match.index));
      }

      // Add bold text
      parts.push(
        <Box
          key={`bold-${key++}`}
          component="strong"
          sx={{ fontWeight: 600, color: 'text.primary' }}
        >
          {match[1]}
        </Box>
      );

      currentIndex = match.index + match[0].length;
    }

    // Add remaining text
    if (currentIndex < text.length) {
      parts.push(text.substring(currentIndex));
    }

    return parts.length > 0 ? parts : text;
  };

  return (
    <Box sx={{ '& > *:last-child': { mb: 0 } }}>
      {parseMarkdown(text)}
    </Box>
  );
};

export default MarkdownText;

