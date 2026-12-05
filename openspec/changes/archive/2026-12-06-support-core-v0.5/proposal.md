## Why

sylvia-iot-core 0.5 adds message formats of applications and networks (JSON or Protocol Buffers) and unit invitations with members. The MCP tools cannot set the format or manage invitations and members, and the unit tool descriptions say "owned by the current user" while normal users see the units they are members of.

## What Changes

- `application_create`, `application_update`, `network_create` and `network_update` accept optional `format` (`json` or `protobuf`).
- New unit tools: `unit_invite_create`, `unit_invite_list`, `unit_invite_delete`, `unit_join` and `unit_member_delete` (remove a member or leave the unit).
- `unit_count` and `unit_list` describe the units that the user is a member of (the owner is a member). `unit_get` describes the `members` field (user IDs with accounts and names).
- Error results include the error `code` (such as `err_broker_invite_invalid: ...`). Errors without `message` were only `HTTP 400`.
- README: tool count and the unit tool list.
- No admin-only tools: removing a user from all units (`DELETE /unit/member/{userId}`), user verification and telemetry settings are out of scope.

## Capabilities

### New Capabilities

### Modified Capabilities

- `unit`: invitation and member tools, member semantics of count/list/get
- `application`: `format` of create and update
- `network`: `format` of create and update

## Impact

- `src/tools/unit.js`, `src/tools/application.js`, `src/tools/network.js`
- `src/auth.js`, `src/coremgr.js`, `src/data.js`: error results
- `test-mcp.mjs`: format and invitation/member steps
- `README.md`
- Requires sylvia-iot-core 0.5 or later (the CI uses the latest release from sylvia-iot-deployment).
