# Unit Capability Spec

## Purpose

Exposes MCP tools for managing units via the Sylvia-IoT coremgr/broker API. Covers unit creation, count, listing, retrieval, update, and deletion.

## Requirements

### Requirement: Unit creation
The MCP server SHALL expose a tool `unit_create` that calls `POST /coremgr/api/v1/unit` and accepts required `code` (string, pattern `[A-Za-z0-9][A-Za-z0-9-_]*`), optional `name` (string), and optional `info` (object).

#### Scenario: Create a unit
- **WHEN** the LLM calls `unit_create` with `code: "sylvia"` and optional `name`
- **THEN** the tool sends `{ data: { code, name?, info? } }` and returns `{ data: { unitId } }` as JSON

#### Scenario: Duplicate unit code
- **WHEN** the LLM calls `unit_create` with a `code` that is already in use
- **THEN** the tool returns `{ content: [...], isError: true }` with error code `err_broker_unit_exist`

### Requirement: Unit count
The MCP server SHALL expose a tool `unit_count` that calls `GET /coremgr/api/v1/unit/count` and accepts optional `contains` (string) to filter by code substring. Normal users count the units that they are members of (the owner is a member); administrators and managers count all units.

#### Scenario: Count own units
- **WHEN** the LLM calls `unit_count` with no parameters
- **THEN** the tool returns `{ data: { count: N } }` as JSON

### Requirement: Unit list
The MCP server SHALL expose a tool `unit_list` that calls `GET /coremgr/api/v1/unit/list` and accepts optional `contains` (string), `offset` (number), `limit` (number), and `sort` (string). Normal users list the units that they are members of (the owner is a member); administrators and managers list all units.

#### Scenario: List own units
- **WHEN** the LLM calls `unit_list` with no parameters
- **THEN** the tool returns `{ data: [...] }` sorted by `code:asc` with up to 100 items; each item includes `unitId`, `code`, `createdAt`, `modifiedAt`, `ownerId`, `memberIds`, `name`, `info`

### Requirement: Unit retrieval
The MCP server SHALL expose a tool `unit_get` that calls `GET /coremgr/api/v1/unit/{unitId}`. The unit includes `members` with `userId`, `account` and `name` of each member in the order of `memberIds`; `account` and `name` are null for members without account snapshots.

#### Scenario: Get existing unit
- **WHEN** the LLM calls `unit_get` with a valid `unitId`
- **THEN** the tool returns the unit object including `members` as formatted JSON

#### Scenario: Unit not found
- **WHEN** the LLM calls `unit_get` with a non-existent `unitId`
- **THEN** the tool returns `{ content: [...], isError: true }` with a 404 error message

### Requirement: Unit update
The MCP server SHALL expose a tool `unit_update` that calls `PATCH /coremgr/api/v1/unit/{unitId}` and accepts optional `name` (string) and optional `info` (object).

#### Scenario: Update unit display name
- **WHEN** the LLM calls `unit_update` with `unitId` and `name`
- **THEN** the tool sends `{ data: { name } }` and returns `{ content: [{ type: "text", text: "updated" }] }` on HTTP 204

### Requirement: Unit deletion
The MCP server SHALL expose a tool `unit_delete` that calls `DELETE /coremgr/api/v1/unit/{unitId}` and deletes the unit along with all its resources.

#### Scenario: Delete existing unit
- **WHEN** the LLM calls `unit_delete` with a valid `unitId`
- **THEN** the tool sends the DELETE request and returns `{ content: [{ type: "text", text: "deleted" }] }` on HTTP 204

### Requirement: Unit invitation creation
The MCP server SHALL expose a tool `unit_invite_create` that calls `POST /coremgr/api/v1/unit/{unitId}/invite` and accepts required `unitId` (string), optional `expiresIn` (number, seconds, 1~2592000, default 604800) and optional `maxUses` (number, 1~1000, default 1).

#### Scenario: Create an invitation
- **WHEN** the LLM calls `unit_invite_create` with `unitId`
- **THEN** the tool sends `{ data: { expiresIn?, maxUses? } }` and returns `{ data: { inviteId, code, expiredAt } }` as JSON; the code is returned only once

#### Scenario: Member who is not the owner
- **WHEN** a member who is not the owner calls `unit_invite_create`
- **THEN** the tool returns `{ content: [...], isError: true }` with error code `err_broker_not_unit_owner`

### Requirement: Unit invitation list
The MCP server SHALL expose a tool `unit_invite_list` that calls `GET /coremgr/api/v1/unit/{unitId}/invite/list`.

#### Scenario: List invitations
- **WHEN** the LLM calls `unit_invite_list` with `unitId`
- **THEN** the tool returns `{ data: [...] }` in the creation order; each item includes `inviteId`, `createdAt`, `expiredAt`, `createdBy`, `maxUses`, `remainingUses` and no code

### Requirement: Unit invitation deletion
The MCP server SHALL expose a tool `unit_invite_delete` that calls `DELETE /coremgr/api/v1/unit/{unitId}/invite/{inviteId}` to revoke the invitation.

#### Scenario: Revoke an invitation
- **WHEN** the LLM calls `unit_invite_delete` with `unitId` and `inviteId`
- **THEN** the tool returns `{ content: [{ type: "text", text: "deleted" }] }` on HTTP 204

#### Scenario: Invitation not found
- **WHEN** the LLM calls `unit_invite_delete` with a non-existent `inviteId`
- **THEN** the tool returns `{ content: [...], isError: true }` with a 404 error message

### Requirement: Unit join
The MCP server SHALL expose a tool `unit_join` that calls `POST /coremgr/api/v1/unit/join` and accepts required `code` (string, the invitation code).

#### Scenario: Join a unit
- **WHEN** the LLM calls `unit_join` with a valid `code`
- **THEN** the tool sends `{ data: { code } }` and returns `{ data: { unitId } }` as JSON; joining a unit that the user is already a member of does not use the invitation

#### Scenario: Invalid invitation
- **WHEN** the LLM calls `unit_join` with a wrong, expired or used-up code
- **THEN** the tool returns `{ content: [...], isError: true }` with error code `err_broker_invite_invalid`

### Requirement: Unit member removal
The MCP server SHALL expose a tool `unit_member_delete` that calls `DELETE /coremgr/api/v1/unit/{unitId}/member/{userId}`. The owner, administrators and managers can remove members, and members can remove themselves to leave the unit.

#### Scenario: Leave a unit
- **WHEN** a member calls `unit_member_delete` with `unitId` and the member's own `userId`
- **THEN** the tool returns `{ content: [{ type: "text", text: "deleted" }] }` on HTTP 204

#### Scenario: Remove the owner
- **WHEN** the LLM calls `unit_member_delete` with the owner's `userId`
- **THEN** the tool returns `{ content: [...], isError: true }` with error code `err_param`
