import { Operation, TreeNode } from '../types';
import { NumberNodeView } from './NumberNodeView';

interface Props {
  roots: TreeNode[];
  canReply: boolean;
  onReply: (parentId: number, operation: Operation, operand: number) => Promise<void>;
}

export function Tree({ roots, canReply, onReply }: Props) {
  if (roots.length === 0) {
    return <div className="empty">No discussions yet. Be the first to start one.</div>;
  }
  return (
    <div className="tree">
      {roots.map((root) => (
        <NumberNodeView
          key={root.id}
          node={root}
          canReply={canReply}
          onReply={onReply}
        />
      ))}
    </div>
  );
}
