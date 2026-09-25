export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant' | 'system';
  content: string;
  timestamp: string;
  codeSnippet?: string;
  language?: string;
}

export interface ChatContext {
  code: string;
  language: string;
  filename: string;
  timeComplexity: string;
  spaceComplexity: string;
  efficiencyScore: number;
  suggestions?: string[];
}
