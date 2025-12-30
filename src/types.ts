export type AgentRole = 'orchestrator' | 'worker' | 'specialist' | 'user';

export interface Agent {
  id: string;
  name: string;
  role: AgentRole;
  description?: string;
}

export type TraceEventType =
  | 'user_query'
  | 'agent_thinking'
  | 'agent_response'
  | 'tool_call'
  | 'tool_result'
  | 'delegation'
  | 'aggregation'
  | 'final_response';

export interface TraceEvent {
  id: string;
  type: TraceEventType;
  agentId: string;
  targetAgentId?: string;
  timestamp: number;
  duration?: number;
  content: string;
  metadata?: Record<string, unknown>;
  status: 'pending' | 'running' | 'completed' | 'error';
}

export interface TraceSession {
  id: string;
  startTime: number;
  endTime?: number;
  query: string;
  agents: Agent[];
  events: TraceEvent[];
  status: 'active' | 'completed' | 'error';
}

export interface ConnectionConfig {
  type: 'websocket' | 'sse' | 'demo';
  url?: string;
}
