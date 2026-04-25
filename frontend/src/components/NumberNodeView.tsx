import { useState } from 'react';
import { Operation, TreeNode } from '../types';
import { OperationForm } from './OperationForm';

interface Props {
  node: TreeNode;
  canReply: boolean;
  onReply: (parentId: number, operation: Operation, operand: number) => Promise<void>;
}

function formatNumber(n: number): string {
  if (Number.isInteger(n)) return String(n);
  return Number(n.toFixed(6)).toString();
}

export function NumberNodeView({ node, canReply, onReply }: Props) {
  const [showForm, setShowForm] = useState(false);

  const isStart = node.operation === null;

  return (
    <div className={`node ${isStart ? 'node-start' : 'node-op'}`}>
      <div className="node-header">
        <span className="node-value">{formatNumber(node.value)}</span>
        {!isStart && (
          <span className="node-op-badge">
            {node.operation} {formatNumber(node.operand)}
          </span>
        )}
        <span className="node-meta">
          by <strong>{node.username}</strong>
        </span>
      </div>

      {canReply && !showForm && (
        <button
          className="btn btn-ghost btn-sm"
          onClick={() => setShowForm(true)}
        >
          Reply with operation
        </button>
      )}

      {showForm && (
        <OperationForm
          parentValue={node.value}
          onCancel={() => setShowForm(false)}
          onSubmit={async (operation, operand) => {
            await onReply(node.id, operation, operand);
            setShowForm(false);
          }}
        />
      )}

      {node.children.length > 0 && (
        <div className="node-children">
          {node.children.map((child) => (
            <NumberNodeView
              key={child.id}
              node={child}
              canReply={canReply}
              onReply={onReply}
            />
          ))}
        </div>
      )}
    </div>
  );
}
