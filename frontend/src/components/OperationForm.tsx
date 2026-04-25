import { FormEvent, useState } from 'react';
import { Operation } from '../types';

interface Props {
  parentValue: number;
  onSubmit: (operation: Operation, operand: number) => Promise<void>;
  onCancel: () => void;
}

const OPS: Operation[] = ['+', '-', '*', '/'];

export function OperationForm({ parentValue, onSubmit, onCancel }: Props) {
  const [operation, setOperation] = useState<Operation>('+');
  const [operand, setOperand] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handle = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const num = Number(operand);
    if (!Number.isFinite(num)) {
      setError('Please enter a valid number');
      return;
    }
    if (operation === '/' && num === 0) {
      setError('Cannot divide by zero');
      return;
    }
    setBusy(true);
    try {
      await onSubmit(operation, num);
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="op-form" onSubmit={handle}>
      <div className="row">
        <span className="op-preview">{parentValue}</span>
        <select
          value={operation}
          onChange={(e) => setOperation(e.target.value as Operation)}
          aria-label="operation"
        >
          {OPS.map((op) => (
            <option key={op} value={op}>
              {op}
            </option>
          ))}
        </select>
        <input
          type="number"
          step="any"
          placeholder="number"
          value={operand}
          onChange={(e) => setOperand(e.target.value)}
          required
          autoFocus
        />
        <button type="submit" className="btn btn-primary" disabled={busy}>
          Reply
        </button>
        <button type="button" onClick={onCancel} className="btn btn-ghost">
          Cancel
        </button>
      </div>
      {error && <div className="error">{error}</div>}
    </form>
  );
}
