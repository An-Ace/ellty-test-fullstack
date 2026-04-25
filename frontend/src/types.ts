export type Operation = '+' | '-' | '*' | '/';

export interface User {
  id: number;
  username: string;
}

export interface NumberNode {
  id: number;
  parentId: number | null;
  userId: number;
  username: string;
  operation: Operation | null;
  operand: number;
  value: number;
  createdAt: string;
}

export interface TreeNode extends NumberNode {
  children: TreeNode[];
}

export function buildForest(nodes: NumberNode[]): TreeNode[] {
  const map = new Map<number, TreeNode>();
  nodes.forEach((n) => map.set(n.id, { ...n, children: [] }));
  const roots: TreeNode[] = [];
  map.forEach((node) => {
    if (node.parentId === null) {
      roots.push(node);
    } else {
      const parent = map.get(node.parentId);
      if (parent) parent.children.push(node);
    }
  });
  return roots;
}
