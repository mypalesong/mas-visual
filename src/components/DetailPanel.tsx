import { useTraceStore } from '../store';
import type { TraceEventType } from '../types';

const eventLabels: Record<TraceEventType, string> = {
  user_query: 'User Query',
  agent_thinking: 'Agent Thinking',
  agent_response: 'Agent Response',
  tool_call: 'Tool Call',
  tool_result: 'Tool Result',
  delegation: 'Delegation',
  aggregation: 'Aggregation',
  final_response: 'Final Response'
};

export function DetailPanel() {
  const { session, selectedEventId, selectEvent } = useTraceStore();

  const selectedEvent = session?.events.find(e => e.id === selectedEventId);

  if (!selectedEvent) {
    return (
      <div className="detail-panel">
        <div className="detail-header">
          <h3>Event Details</h3>
        </div>
        <div className="detail-content">
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <h3>No Event Selected</h3>
            <p>Click on an event in the timeline to see details</p>
          </div>
        </div>
      </div>
    );
  }

  const agent = session?.agents.find(a => a.id === selectedEvent.agentId);
  const targetAgent = selectedEvent.targetAgentId
    ? session?.agents.find(a => a.id === selectedEvent.targetAgentId)
    : null;

  const formatTime = (timestamp: number) => {
    if (!session) return '';
    const elapsed = timestamp - session.startTime;
    return `+${(elapsed / 1000).toFixed(3)}s`;
  };

  return (
    <div className="detail-panel">
      <div className="detail-header">
        <h3>Event Details</h3>
        <button
          className="btn btn-secondary"
          onClick={() => selectEvent(null)}
          style={{ padding: '4px 12px', fontSize: '12px' }}
        >
          Close
        </button>
      </div>
      <div className="detail-content">
        <div className="detail-section">
          <h4>Type</h4>
          <p style={{
            color: 'var(--accent-blue)',
            fontWeight: 500,
            fontSize: '14px'
          }}>
            {eventLabels[selectedEvent.type]}
          </p>
        </div>

        <div className="detail-section">
          <h4>Status</h4>
          <p style={{
            color: selectedEvent.status === 'completed' ? 'var(--accent-green)'
                 : selectedEvent.status === 'running' ? 'var(--accent-yellow)'
                 : selectedEvent.status === 'error' ? 'var(--accent-red)'
                 : 'var(--text-secondary)',
            fontWeight: 500,
            fontSize: '14px',
            textTransform: 'capitalize'
          }}>
            {selectedEvent.status}
          </p>
        </div>

        <div className="detail-section">
          <h4>Agent</h4>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{
              padding: '4px 8px',
              background: 'var(--bg-tertiary)',
              borderRadius: '4px',
              fontSize: '13px'
            }}>
              {agent?.name || selectedEvent.agentId}
            </span>
            {targetAgent && (
              <>
                <span style={{ color: 'var(--text-secondary)' }}>→</span>
                <span style={{
                  padding: '4px 8px',
                  background: 'var(--bg-tertiary)',
                  borderRadius: '4px',
                  fontSize: '13px'
                }}>
                  {targetAgent.name}
                </span>
              </>
            )}
          </div>
        </div>

        <div className="detail-section">
          <h4>Timing</h4>
          <div style={{ fontSize: '13px', color: 'var(--text-secondary)' }}>
            <p>Started: {formatTime(selectedEvent.timestamp)}</p>
            {selectedEvent.duration && (
              <p>Duration: {selectedEvent.duration}ms</p>
            )}
          </div>
        </div>

        <div className="detail-section">
          <h4>Content</h4>
          <pre>{selectedEvent.content}</pre>
        </div>

        {selectedEvent.metadata && Object.keys(selectedEvent.metadata).length > 0 && (
          <div className="detail-section">
            <h4>Metadata</h4>
            <pre>{JSON.stringify(selectedEvent.metadata, null, 2)}</pre>
          </div>
        )}
      </div>
    </div>
  );
}
