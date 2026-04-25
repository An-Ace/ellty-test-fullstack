import { buildForest, NumberNode } from './types';

describe('buildForest', () => {
  test('returns empty array for empty input', () => {
    expect(buildForest([])).toEqual([]);
  });

  test('builds a tree from flat list', () => {
    const flat: NumberNode[] = [
      { id: 1, parentId: null, userId: 1, username: 'a', operation: null, operand: 5, value: 5, createdAt: 't1' },
      { id: 2, parentId: 1, userId: 2, username: 'b', operation: '+', operand: 3, value: 8, createdAt: 't2' },
      { id: 3, parentId: 2, userId: 3, username: 'c', operation: '*', operand: 2, value: 16, createdAt: 't3' },
      { id: 4, parentId: 1, userId: 2, username: 'b', operation: '-', operand: 1, value: 4, createdAt: 't4' },
    ];

    const roots = buildForest(flat);
    expect(roots).toHaveLength(1);
    expect(roots[0].id).toBe(1);
    expect(roots[0].children).toHaveLength(2);
    expect(roots[0].children[0].id).toBe(2);
    expect(roots[0].children[0].children[0].value).toBe(16);
    expect(roots[0].children[1].value).toBe(4);
  });

  test('returns multiple roots when multiple starting numbers exist', () => {
    const flat: NumberNode[] = [
      { id: 1, parentId: null, userId: 1, username: 'a', operation: null, operand: 5, value: 5, createdAt: 't1' },
      { id: 2, parentId: null, userId: 1, username: 'a', operation: null, operand: 10, value: 10, createdAt: 't2' },
    ];
    const roots = buildForest(flat);
    expect(roots).toHaveLength(2);
  });
});
