import type { Agent, TraceEvent } from './types';

// Demo agents
export const demoAgents: Agent[] = [
  { id: 'user', name: 'User', role: 'user' },
  { id: 'orchestrator', name: 'Orchestrator', role: 'orchestrator', description: 'Main coordinator agent' },
  { id: 'researcher', name: 'Researcher', role: 'worker', description: 'Web search and analysis' },
  { id: 'coder', name: 'Coder', role: 'specialist', description: 'Code generation and review' },
  { id: 'summarizer', name: 'Summarizer', role: 'worker', description: 'Content summarization' }
];

// Demo events generator
export function generateDemoEvents(query: string): TraceEvent[] {
  const baseTime = Date.now();

  return [
    {
      id: crypto.randomUUID(),
      type: 'user_query',
      agentId: 'user',
      timestamp: baseTime,
      content: query,
      status: 'completed'
    },
    {
      id: crypto.randomUUID(),
      type: 'agent_thinking',
      agentId: 'orchestrator',
      timestamp: baseTime + 100,
      duration: 500,
      content: 'Analyzing query and determining the best approach...',
      status: 'completed'
    },
    {
      id: crypto.randomUUID(),
      type: 'delegation',
      agentId: 'orchestrator',
      targetAgentId: 'researcher',
      timestamp: baseTime + 600,
      content: 'Delegating research task to gather relevant information',
      status: 'completed'
    },
    {
      id: crypto.randomUUID(),
      type: 'tool_call',
      agentId: 'researcher',
      timestamp: baseTime + 700,
      content: 'web_search({ query: "' + query.slice(0, 30) + '..." })',
      metadata: { tool: 'web_search', args: { query } },
      status: 'completed'
    },
    {
      id: crypto.randomUUID(),
      type: 'tool_result',
      agentId: 'researcher',
      timestamp: baseTime + 1500,
      duration: 800,
      content: 'Found 5 relevant sources with detailed information...',
      status: 'completed'
    },
    {
      id: crypto.randomUUID(),
      type: 'agent_response',
      agentId: 'researcher',
      targetAgentId: 'orchestrator',
      timestamp: baseTime + 2000,
      content: 'Research complete. Key findings: Multiple approaches available, best practices identified.',
      status: 'completed'
    },
    {
      id: crypto.randomUUID(),
      type: 'delegation',
      agentId: 'orchestrator',
      targetAgentId: 'coder',
      timestamp: baseTime + 2100,
      content: 'Delegating code implementation based on research findings',
      status: 'completed'
    },
    {
      id: crypto.randomUUID(),
      type: 'agent_thinking',
      agentId: 'coder',
      timestamp: baseTime + 2200,
      duration: 400,
      content: 'Planning implementation approach...',
      status: 'completed'
    },
    {
      id: crypto.randomUUID(),
      type: 'tool_call',
      agentId: 'coder',
      timestamp: baseTime + 2600,
      content: 'code_generate({ language: "typescript", type: "implementation" })',
      metadata: { tool: 'code_generate' },
      status: 'completed'
    },
    {
      id: crypto.randomUUID(),
      type: 'tool_result',
      agentId: 'coder',
      timestamp: baseTime + 3500,
      duration: 900,
      content: 'Generated 150 lines of TypeScript code with proper typing...',
      status: 'completed'
    },
    {
      id: crypto.randomUUID(),
      type: 'agent_response',
      agentId: 'coder',
      targetAgentId: 'orchestrator',
      timestamp: baseTime + 3700,
      content: 'Implementation complete with full type safety and error handling.',
      status: 'completed'
    },
    {
      id: crypto.randomUUID(),
      type: 'delegation',
      agentId: 'orchestrator',
      targetAgentId: 'summarizer',
      timestamp: baseTime + 3800,
      content: 'Delegating final summary generation',
      status: 'completed'
    },
    {
      id: crypto.randomUUID(),
      type: 'aggregation',
      agentId: 'summarizer',
      timestamp: baseTime + 4000,
      content: 'Combining research findings and implementation details...',
      status: 'completed'
    },
    {
      id: crypto.randomUUID(),
      type: 'agent_response',
      agentId: 'summarizer',
      targetAgentId: 'orchestrator',
      timestamp: baseTime + 4500,
      content: 'Summary ready with key points and code examples.',
      status: 'completed'
    },
    {
      id: crypto.randomUUID(),
      type: 'final_response',
      agentId: 'orchestrator',
      targetAgentId: 'user',
      timestamp: baseTime + 4700,
      content: 'Here is a comprehensive answer to your query, including research findings and a complete implementation...',
      status: 'completed'
    }
  ];
}

// Simulate real-time event streaming
export async function* streamDemoEvents(query: string): AsyncGenerator<TraceEvent | Agent> {
  // First yield agents
  for (const agent of demoAgents) {
    yield agent;
    await sleep(50);
  }

  const events = generateDemoEvents(query);

  for (let i = 0; i < events.length; i++) {
    const event = events[i];

    // First yield as pending/running
    yield { ...event, status: 'running' as const };

    // Wait for "processing"
    const processingTime = event.duration || (200 + Math.random() * 500);
    await sleep(processingTime);

    // Then yield as completed
    yield { ...event, status: 'completed' as const };

    // Small gap between events
    await sleep(100 + Math.random() * 200);
  }
}

function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}
