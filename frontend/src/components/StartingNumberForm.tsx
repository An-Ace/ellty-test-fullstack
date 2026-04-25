import { FormEvent, useState } from 'react';

interface Props {
  onSubmit: (operand: number) => Promise<void>;
}

export function StartingNumberForm({ onSubmit }: Props) {
  const [value, setValue] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const handle = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    const num = Number(value);
    if (!Number.isFinite(num)) {
      setError('Please enter a valid number');
      return;
    }
    setBusy(true);
    try {
      await onSubmit(num);
      setValue('');
    } catch (err) {
      setError(err instanceof Error ? err.message : String(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="starting-form" onSubmit={handle}>
      <h3>Start a new chain</h3>
      <div className="row">
        <input
          type="number"
          step="any"
          placeholder="starting number"
          value={value}
          onChange={(e) => setValue(e.target.value)}
          required
        />
        <button type="submit" className="btn btn-primary" disabled={busy}>
          Post
        </button>
      </div>
      {error && <div className="error">{error}</div>}
    </form>
  );
}
