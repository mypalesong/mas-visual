import { useState } from 'react';
import { Sidebar } from './components/Sidebar';
import { Timeline } from './components/Timeline';
import { FlowView } from './components/FlowView';
import { DetailPanel } from './components/DetailPanel';
import { useTraceStore } from './store';

type ViewMode = 'timeline' | 'flow';

function App() {
  const [viewMode, setViewMode] = useState<ViewMode>('timeline');
  const { connectionConfig } = useTraceStore();

  return (
    <div className="app-container">
      <header className="header">
        <h1>
          <span>🔄</span>
          MAS Trace Visualizer
        </h1>
        <div className="header-controls">
          <div className="view-toggle">
            <button
              className={viewMode === 'timeline' ? 'active' : ''}
              onClick={() => setViewMode('timeline')}
            >
              Timeline
            </button>
            <button
              className={viewMode === 'flow' ? 'active' : ''}
              onClick={() => setViewMode('flow')}
            >
              Flow
            </button>
          </div>
          <div className="connection-status">
            <span className={`status-dot ${connectionConfig.type === 'demo' ? 'connected' : ''}`} />
            <span>{connectionConfig.type === 'demo' ? 'Demo Mode' : 'Disconnected'}</span>
          </div>
        </div>
      </header>

      <main className="main-content">
        <Sidebar />
        <div className="flow-container" style={{ flex: 1 }}>
          {viewMode === 'timeline' ? <Timeline /> : <FlowView />}
        </div>
        <DetailPanel />
      </main>
    </div>
  );
}

export default App;
