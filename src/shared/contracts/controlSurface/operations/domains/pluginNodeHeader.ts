import * as z from 'zod'
import { defineOperation } from '../defineOperation'

// Session Desk (#46): the link buttons plugins put in window headers.
export const pluginNodeHeaderStateOperation = defineOperation({
  input: z.strictObject({
    pluginId: z.string().max(80).trim().min(1),
    buttonId: z.string().max(80).trim().min(1),
    projectId: z.string().max(200).trim().min(1),
    expectedRevision: z.string().max(200).trim().min(1),
    expectedRuntimeGeneration: z.number().int(),
  }),
  errors: ['plugin.operation_failed'],
  id: 'plugin.nodeHeader.state',
  kind: 'query',
  // Asks each plugin backend for its header buttons; runs plugin code.
  scope: 'interact',
  availability: 'always',
  summary: 'Read the header buttons plugins show on canvas windows',
})
