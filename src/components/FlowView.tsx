import { useMemo, useCallback } from 'react';
import ReactFlow, {
  Node,
  Edge,
  Background,
  Controls,
  MarkerType,
  NodeTypes,
  useNodesState,
  useEdgesState,
} from 'reactflow';
import 'reactflow/dist/style.css';
import { useTraceStore } from '../store';

interface AgentNodeData {
  label: string;
  role: string;
  eventCount: number;
}

function AgentNode({ data }: { data: AgentNodeData }) {
  const roleColors: Record<string, string> = {
    user: '#3fb950',
    orchestrator: '#a371f7',
    worker: '#58a6ff',
    specialist: '#39c5cf'
  };

  return (
    <div style={{
      padding: '12px 16px',
      borderRadius: '8px',
      background: '#161b22',
      border: `2px solid ${roleColors[data.role] || '#30363d'}`,
      minWidth: '120px',
      textAlign: 'center'
    }}>
      <div style={{
        fontWeight: 600,
        fontSize: '14px',
        color: '#e6edf3',
        marginBottom: '4px'
      }}>
        {data.label}
      </div>
      <div style={{
        fontSize: '11px',
        color: '#8b949e',
        textTransform: 'uppercase'
      }}>
        {data.role}
      </div>
      {data.eventCount > 0 && (
        <div style={{
          marginTop: '6px',
          fontSize: '11px',
          color: roleColors[data.role],
        }}>
          {data.eventCount} events
        </div>
      )}
    </div>
  );
}

const nodeTypes: NodeTypes = {
  agent: AgentNode,
};

export function FlowView() {
  const { session, selectEvent } = useTraceStore();

  const { initialNodes, initialEdges } = useMemo(() => {
    if (!session || session.agents.length === 0) {
      return { initialNodes: [], initialEdges: [] };
    }

    const nodes: Node[] = [];
    const edges: Edge[] = [];
    const edgeSet = new Set<string>();

    // Position agents in a layout
    const userAgent = session.agents.find(a => a.role === 'user');
    const orchestrator = session.agents.find(a => a.role === 'orchestrator');
    const workers = session.agents.filter(a => a.role === 'worker' || a.role === 'specialist');

    // Count events per agent
    const eventCounts: Record<string, number> = {};
    session.events.forEach(e => {
      eventCounts[e.agentId] = (eventCounts[e.agentId] || 0) + 1;
    });

    // User at top
    if (userAgent) {
      nodes.push({
        id: userAgent.id,
        type: 'agent',
        position: { x: 250, y: 0 },
        data: { label: userAgent.name, role: userAgent.role, eventCount: eventCounts[userAgent.id] || 0 }
      });
    }

    // Orchestrator in middle
    if (orchestrator) {
      nodes.push({
        id: orchestrator.id,
        type: 'agent',
        position: { x: 250, y: 120 },
        data: { label: orchestrator.name, role: orchestrator.role, eventCount: eventCounts[orchestrator.id] || 0 }
      });
    }

    // Workers at bottom
    workers.forEach((worker, i) => {
      const xOffset = (i - (workers.length - 1) / 2) * 180;
      nodes.push({
        id: worker.id,
        type: 'agent',
        position: { x: 250 + xOffset, y: 260 },
        data: { label: worker.name, role: worker.role, eventCount: eventCounts[worker.id] || 0 }
      });
    });

    // Create edges from events
    session.events.forEach(event => {
      if (event.targetAgentId) {
        const edgeKey = `${event.agentId}-${event.targetAgentId}`;
        if (!edgeSet.has(edgeKey)) {
          edgeSet.add(edgeKey);
          edges.push({
            id: edgeKey,
            source: event.agentId,
            target: event.targetAgentId,
            animated: event.status === 'running',
            style: { stroke: '#58a6ff', strokeWidth: 2 },
            markerEnd: { type: MarkerType.ArrowClosed, color: '#58a6ff' }
          });
        }
      }
    });

    return { initialNodes: nodes, initialEdges: edges };
  }, [session]);

  const [nodes, , onNodesChange] = useNodesState(initialNodes);
  const [edges, , onEdgesChange] = useEdgesState(initialEdges);

  const onNodeClick = useCallback((_: React.MouseEvent, node: Node) => {
    // Find the most recent event for this agent
    const agentEvents = session?.events.filter(e => e.agentId === node.id) || [];
    if (agentEvents.length > 0) {
      selectEvent(agentEvents[agentEvents.length - 1].id);
    }
  }, [session, selectEvent]);

  if (!session || session.agents.length === 0) {
    return (
      <div className="flow-container">
        <div className="empty-state">
          <div className="empty-state-icon">🔄</div>
          <h3>No Flow Data</h3>
          <p>Run a demo to see the agent interaction flow</p>
        </div>
      </div>
    );
  }

  return (
    <div className="flow-container" style={{ width: '100%', height: '100%' }}>
      <ReactFlow
        nodes={nodes}
        edges={edges}
        onNodesChange={onNodesChange}
        onEdgesChange={onEdgesChange}
        onNodeClick={onNodeClick}
        nodeTypes={nodeTypes}
        fitView
        proOptions={{ hideAttribution: true }}
      >
        <Background color="#30363d" gap={20} />
        <Controls />
      </ReactFlow>
    </div>
  );
}
