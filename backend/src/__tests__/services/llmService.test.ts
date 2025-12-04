import { generateText, generateJSON } from '../../services/llmService';

describe('LLM Service', () => {
  describe('generateText', () => {
    it('should generate text from a prompt', async () => {
      const prompt = 'Say hello in one sentence';
      const result = await generateText(prompt, undefined, 0.7);

      expect(result).toBeDefined();
      expect(typeof result).toBe('string');
      expect(result.length).toBeGreaterThan(0);
    }, 30000);

    it('should handle system instructions', async () => {
      const prompt = 'What is 2+2?';
      const systemInstruction = 'You are a helpful math assistant';
      const result = await generateText(prompt, systemInstruction, 0.7);

      expect(result).toBeDefined();
      expect(result.length).toBeGreaterThan(0);
    }, 30000);
  });

  describe('generateJSON', () => {
    it('should generate valid JSON', async () => {
      const prompt = 'Return a JSON object with a "name" field set to "test"';
      const result = await generateJSON<{ name: string }>(prompt);

      expect(result).toBeDefined();
      expect(result.name).toBe('test');
    }, 30000);
  });
});

