export const deAgentAttention = {
  agentAttention: {
    blocked: 'Braucht deine Antwort',
    permission: 'Braucht eine Freigabe',
    question: 'Hat eine Frage',
    plan: 'Plan bereit zur Durchsicht',
    finished: 'Fertig',

    /** One system notification for Agents that needed you within the same moment. */
    systemSummary: '{{count}} Agents brauchen dich',
  },
  agentActivity: {
    title: 'Agents',
    pillWaiting_one: '{{count}} Agent braucht dich. Agents anzeigen',
    pillWaiting_other: '{{count}} Agents brauchen dich. Agents anzeigen',
    pillWorking_one: '{{count}} Agent arbeitet. Agents anzeigen',
    pillWorking_other: '{{count}} Agents arbeiten. Agents anzeigen',
    waiting: 'Braucht dich',
    working: 'Arbeitet',
    attentionRow: '{{title}}, {{place}}, {{status}}',
    waitingRow: '{{title}}, {{place}}, {{status}}, {{waited}}',
    workingRow: '{{title}}, {{place}}, arbeitet',
  },
  agentIsland: {
    region: 'Agents, die dich brauchen',
    project: 'Projekt',
  },
} as const
