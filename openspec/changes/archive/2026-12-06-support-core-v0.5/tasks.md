## 1. Application and Network Format

- [x] 1.1 Add optional `format` (`json` | `protobuf`) to `application_create` and `application_update` in `src/tools/application.js`
- [x] 1.2 Add optional `format` (`json` | `protobuf`) to `network_create` and `network_update` in `src/tools/network.js`

## 2. Unit Invitations and Members

- [x] 2.1 Update descriptions of `unit_count`, `unit_list` (member units) and `unit_get` (`members`) in `src/tools/unit.js`
- [x] 2.2 Add `unit_invite_create`, `unit_invite_list` and `unit_invite_delete`
- [x] 2.3 Add `unit_join`
- [x] 2.4 Add `unit_member_delete`
- [x] 2.5 Include the error `code` in error results of `src/auth.js`, `src/coremgr.js` and `src/data.js` (responses such as `err_broker_invite_invalid` have no `message`, and the result was only `HTTP 400`)

## 3. Tests and Documents

- [x] 3.1 Extend `test-mcp.mjs`: create an application with `protobuf`, update the format, invitation create/list/join/delete, and removing the owner as a member is an error
- [x] 3.2 Update README (tool count and unit tools)
- [x] 3.3 Run `node test-mcp.mjs` against sylvia-iot-core 0.5
