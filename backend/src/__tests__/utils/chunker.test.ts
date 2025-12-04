import { chunkCode } from '../../utils/chunker';

describe('Chunker', () => {
  it('should chunk code into smaller pieces', () => {
    const content = 'line1\nline2\nline3\nline4\nline5';
    const chunks = chunkCode(content, 'test.ts', 50, 10);

    expect(chunks.length).toBeGreaterThan(0);
    expect(chunks[0].filePath).toBe('test.ts');
    expect(chunks[0].startLine).toBe(1);
  });

  it('should preserve file path in chunks', () => {
    const content = 'test content';
    const chunks = chunkCode(content, 'src/file.ts', 100);

    expect(chunks[0].filePath).toBe('src/file.ts');
  });

  it('should handle empty content', () => {
    const chunks = chunkCode('', 'test.ts');
    expect(chunks.length).toBe(0);
  });
});

