import { create } from 'zustand';
import type { Agent, TraceEvent, TraceSession, ConnectionConfig } from './types';

interface TraceStore {
  session: TraceSession | null;
  connectionConfig: ConnectionConfig;
  isConnected: boolean;
  selectedEventId: string | null;

  // Actions
  setConnectionConfig: (config: ConnectionConfig) => void;
  setConnected: (connected: boolean) => void;
  startSession: (query: string) => void;
  addAgent: (agent: Agent) => void;
  addEvent: (event: TraceEvent) => void;
  updateEvent: (eventId: string, updates: Partial<TraceEvent>) => void;
  selectEvent: (eventId: string | null) => void;
  endSession: () => void;
  reset: () => void;
}

export const useTraceStore = create<TraceStore>((set) => ({
  session: null,
  connectionConfig: { type: 'demo' },
  isConnected: false,
  selectedEventId: null,

  setConnectionConfig: (config) => set({ connectionConfig: config }),

  setConnected: (connected) => set({ isConnected: connected }),

  startSession: (query) => set({
    session: {
      id: crypto.randomUUID(),
      startTime: Date.now(),
      query,
      agents: [],
      events: [],
      status: 'active'
    }
  }),

  addAgent: (agent) => set((state) => ({
    session: state.session ? {
      ...state.session,
      agents: [...state.session.agents, agent]
    } : null
  })),

  addEvent: (event) => set((state) => ({
    session: state.session ? {
      ...state.session,
      events: [...state.session.events, event]
    } : null
  })),

  updateEvent: (eventId, updates) => set((state) => ({
    session: state.session ? {
      ...state.session,
      events: state.session.events.map(e =>
        e.id === eventId ? { ...e, ...updates } : e
      )
    } : null
  })),

  selectEvent: (eventId) => set({ selectedEventId: eventId }),

  endSession: () => set((state) => ({
    session: state.session ? {
      ...state.session,
      endTime: Date.now(),
      status: 'completed'
    } : null
  })),

  reset: () => set({ session: null, selectedEventId: null })
}));
