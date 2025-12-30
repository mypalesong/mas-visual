import { useState } from 'react';
import { useTraceStore } from '../store';
import { streamDemoEvents } from '../demo';
import type { Agent, TraceEvent } from '../types';

export function Sidebar() {
  const [query, setQuery] = useState('How can I implement a real-time collaborative editor?');
  const [isRunning, setIsRunning] = useState(false);

  const { session, startSession, addAgent, addEvent, updateEvent, endSession, reset } = useTraceStore();

  const handleRun = async () => {
    if (isRunning) return;

    reset();
    startSession(query);
    setIsRunning(true);

    try {
      for await (const item of streamDemoEvents(query)) {
        if ('role' in item) {
          // It's an agent
          addAgent(item as Agent);
        } else {
          const event = item as TraceEvent;
          if (event.status === 'running') {
            addEvent(event);
          } else {
            updateEvent(event.id, { status: event.status });
          }
        }
      }
      endSession();
    } finally {
      setIsRunning(false);
    }
  };

  const getAgentInitials = (name: string) => {
    return name.split(' ').map(n => n[0]).join('').toUpperCase();
  };

  return (
    <div className="sidebar">
      <div className="sidebar-section">
        <h3>Query</h3>
        <div className="query-input-container">
          <textarea
            className="query-input"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter your query..."
            disabled={isRunning}
          />
          <button
            className="btn btn-primary"
            onClick={handleRun}
            disabled={isRunning || !query.trim()}
          >
            {isRunning ? 'Processing...' : 'Run Demo'}
          </button>
        </div>
      </div>

      <div className="sidebar-section">
        <h3>Agents ({session?.agents.length || 0})</h3>
        <div className="agent-list">
          {session?.agents.map(agent => (
            <div key={agent.id} className="agent-item">
              <div className={`agent-avatar ${agent.role}`}>
                {getAgentInitials(agent.name)}
              </div>
              <div className="agent-info">
                <h4>{agent.name}</h4>
                <span>{agent.role}</span>
              </div>
            </div>
          ))}
          {(!session || session.agents.length === 0) && (
            <div style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
              No agents active
            </div>
          )}
        </div>
      </div>

      <div className="sidebar-section" style={{ flex: 1 }}>
        <h3>Session Info</h3>
        {session ? (
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
            <p>Status: <span style={{ color: session.status === 'active' ? 'var(--accent-yellow)' : 'var(--accent-green)' }}>
              {session.status}
            </span></p>
            <p>Events: {session.events.length}</p>
            {session.endTime && (
              <p>Duration: {((session.endTime - session.startTime) / 1000).toFixed(2)}s</p>
            )}
          </div>
        ) : (
          <div style={{ color: 'var(--text-secondary)', fontSize: '13px' }}>
            No active session
          </div>
        )}
      </div>
    </div>
  );
}
