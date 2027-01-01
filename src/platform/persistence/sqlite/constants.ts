// The build configuration reads this file, so it must not import application code.
// Session Desk: 16 adds the tiling layout table (SqliteTilingLayoutStore).
export const DB_SCHEMA_VERSION = 16

// @compat sqlite-workspace-state-kv
export const LEGACY_WORKSPACE_STATE_KEY = 'workspace-state-raw'

export const DEFAULT_MAX_WORKSPACE_STATE_RAW_BYTES = 50 * 1024 * 1024
