import { useTraceStore } from '../store';
import type { TraceEvent, TraceEventType } from '../types';

const eventIcons: Record<TraceEventType, string> = {
  user_query: '💬',
  agent_thinking: '🤔',
  agent_response: '💡',
  tool_call: '🔧',
  tool_result: '📊',
  delegation: '📤',
  aggregation: '📥',
  final_response: '✅'
};

const eventLabels: Record<TraceEventType, string> = {
  user_query: 'User Query',
  agent_thinking: 'Thinking',
  agent_response: 'Response',
  tool_call: 'Tool Call',
  tool_result: 'Tool Result',
  delegation: 'Delegation',
  aggregation: 'Aggregation',
  final_response: 'Final Response'
};

export function Timeline() {
  const { session, selectedEventId, selectEvent } = useTraceStore();

  if (!session || session.events.length === 0) {
    return (
      <div className="timeline-container">
        <div className="empty-state">
          <div className="empty-state-icon">📊</div>
          <h3>No Events Yet</h3>
          <p>Run a demo query to see the trace visualization</p>
        </div>
      </div>
    );
  }

  const getAgentName = (agentId: string) => {
    return session.agents.find(a => a.id === agentId)?.name || agentId;
  };

  const formatTime = (timestamp: number) => {
    const elapsed = timestamp - session.startTime;
    return `+${(elapsed / 1000).toFixed(2)}s`;
  };

  return (
    <div className="timeline-container">
      {session.events.map((event: TraceEvent) => (
        <div
          key={event.id}
          className={`timeline-event ${event.status} ${selectedEventId === event.id ? 'selected' : ''}`}
          onClick={() => selectEvent(event.id)}
        >
          <div className={`event-icon ${event.type}`}>
            {eventIcons[event.type]}
          </div>
          <div className="event-content">
            <div className="event-header">
              <span className="event-type">{eventLabels[event.type]}</span>
              <span className="event-time">{formatTime(event.timestamp)}</span>
            </div>
            <div className="event-agent">
              {getAgentName(event.agentId)}
              {event.targetAgentId && ` → ${getAgentName(event.targetAgentId)}`}
            </div>
            <div className="event-text">{event.content}</div>
          </div>
        </div>
      ))}
    </div>
  );
}
