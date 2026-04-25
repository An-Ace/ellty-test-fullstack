import { useCallback, useEffect, useState } from 'react';
import { api } from './api';
import { useAuth } from './AuthContext';
import { AuthPanel } from './components/AuthPanel';
import { StartingNumberForm } from './components/StartingNumberForm';
import { Tree } from './components/Tree';
import { buildForest, NumberNode, Operation } from './types';
import './App.css';

function App() {
  const { user, token } = useAuth();
  const [nodes, setNodes] = useState<NumberNode[]>([]);
  const [loadError, setLoadError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const res = await api.listPosts();
      setNodes(res.nodes);
      setLoadError(null);
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : String(err));
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const handleStart = async (operand: number) => {
    if (!token) return;
    await api.createStarting(operand, token);
    await refresh();
  };

  const handleReply = async (
    parentId: number,
    operation: Operation,
    operand: number,
  ) => {
    if (!token) return;
    await api.createOperation(parentId, operation, operand, token);
    await refresh();
  };

  const roots = buildForest(nodes);

  return (
    <div className="app">
      <header className="app-header">
        <h1>Number Discussions</h1>
        <AuthPanel />
      </header>

      <main className="app-main">
        {user ? (
          <StartingNumberForm onSubmit={handleStart} />
        ) : (
          <div className="hint">
            Log in or register to start a chain or reply with operations.
          </div>
        )}

        {loadError && <div className="error">{loadError}</div>}

        <Tree roots={roots} canReply={!!user} onReply={handleReply} />
      </main>
    </div>
  );
}

export default App;
