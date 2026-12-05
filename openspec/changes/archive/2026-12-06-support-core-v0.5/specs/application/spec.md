## MODIFIED Requirements

### Requirement: Application creation
The MCP server SHALL expose a tool `application_create` that calls `POST /coremgr/api/v1/application` and accepts required `code` (string), `unitId` (string), `hostUri` (string), optional `name` (string), optional `info` (object), optional `ttl` (number, AMQP message TTL in ms), optional `length` (number, AMQP max queue length), and optional `format` (`json` or `protobuf`, default `json`) of messages that the broker sends to the queue.

#### Scenario: Create an application
- **WHEN** the LLM calls `application_create` with `code`, `unitId`, and `hostUri`
- **THEN** the tool sends `{ data: { code, unitId, hostUri, name?, info?, ttl?, length?, format? } }` and returns `{ data: { applicationId, password } }` as JSON; note the password is returned only once

#### Scenario: Duplicate application code in unit
- **WHEN** the LLM calls `application_create` with a `code` already used in that unit
- **THEN** the tool returns `{ content: [...], isError: true }` with error code `err_broker_application_exist`

### Requirement: Application update
The MCP server SHALL expose a tool `application_update` that calls `PATCH /coremgr/api/v1/application/{applicationId}` and accepts optional `hostUri`, `name`, `info`, `ttl`, `length`, `format` (`json` or `protobuf`, changed without reconnecting), and `password` (required when changing `hostUri`).

#### Scenario: Update application host URI
- **WHEN** the LLM calls `application_update` with `applicationId`, `hostUri`, and `password`
- **THEN** the tool sends `{ data: { hostUri, password } }` and returns `{ content: [{ type: "text", text: "updated" }] }` on HTTP 204

#### Scenario: Update display name only
- **WHEN** the LLM calls `application_update` with `applicationId` and `name`
- **THEN** the tool sends `{ data: { name } }` and returns updated confirmation

#### Scenario: Change the message format
- **WHEN** the LLM calls `application_update` with `applicationId` and `format: "protobuf"`
- **THEN** the tool sends `{ data: { format } }` and returns updated confirmation
