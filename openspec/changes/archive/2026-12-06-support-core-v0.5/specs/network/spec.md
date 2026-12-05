## MODIFIED Requirements

### Requirement: Network creation
The MCP server SHALL expose a tool `network_create` that calls `POST /coremgr/api/v1/network` and accepts required `code` (string), `unitId` (string or null for public networks), `hostUri` (string), optional `name` (string), optional `info` (object), optional `ttl` (number, AMQP message TTL in ms), optional `length` (number, AMQP max queue length), and optional `format` (`json` or `protobuf`, default `json`) of messages that the broker sends to the queue.

#### Scenario: Create a private network for a unit
- **WHEN** the LLM calls `network_create` with `code`, `unitId`, and `hostUri`
- **THEN** the tool sends `{ data: { code, unitId, hostUri, name?, info?, ttl?, length?, format? } }` and returns `{ data: { networkId, password } }` as JSON; the password is returned only once

#### Scenario: Duplicate network code
- **WHEN** the LLM calls `network_create` with a `code` already in use
- **THEN** the tool returns `{ content: [...], isError: true }` with error code `err_broker_network_exist`

### Requirement: Network update
The MCP server SHALL expose a tool `network_update` that calls `PATCH /coremgr/api/v1/network/{networkId}` and accepts optional `hostUri`, `name`, `info`, `ttl`, `length`, `format` (`json` or `protobuf`, changed without reconnecting), and `password` (required when changing `hostUri`).

#### Scenario: Update network host URI
- **WHEN** the LLM calls `network_update` with `networkId`, `hostUri`, and `password`
- **THEN** the tool sends `{ data: { hostUri, password } }` and returns `{ content: [{ type: "text", text: "updated" }] }` on HTTP 204

#### Scenario: Change the message format
- **WHEN** the LLM calls `network_update` with `networkId` and `format: "protobuf"`
- **THEN** the tool sends `{ data: { format } }` and returns updated confirmation
