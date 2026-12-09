import { z } from 'zod';
import * as coremgr from '../coremgr.js';

function ok(data) {
  return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
}

function err(e) {
  return { content: [{ type: 'text', text: e.message || String(e) }], isError: true };
}

export function registerApplicationTools(server) {
  server.registerTool(
    'application_create',
    {
      description: 'Create an application. Returns applicationId and the one-time default password.',
      inputSchema: {
        code: z.string().describe('Application code, pattern [A-Za-z0-9][A-Za-z0-9-_]*. Lowercased.'),
        unitId: z.string().describe('Associated unit ID.'),
        hostUri: z.string().describe('Application queue URI (e.g. amqp://host/vhost).'),
        name: z.string().optional().describe('Display name.'),
        info: z.record(z.string(), z.unknown()).optional().describe('Other information.'),
        ttl: z.number().int().optional().describe('AMQP message TTL in milliseconds (0 = unlimited).'),
        length: z.number().int().optional().describe('AMQP max queue length (0 = unlimited).'),
        format: z.enum(['json', 'protobuf']).optional().describe('Message format of queues that the broker sends to (default json).'),
      },
    },
    async ({ code, unitId, hostUri, name, info, ttl, length, format }) => {
      const dataFields = { code, unitId, hostUri };
      if (name !== undefined) dataFields.name = name;
      if (info !== undefined) dataFields.info = info;
      if (ttl !== undefined) dataFields.ttl = ttl;
      if (length !== undefined) dataFields.length = length;
      if (format !== undefined) dataFields.format = format;
      try {
        const data = await coremgr.request('POST', '/api/v1/application', { body: { data: dataFields } });
        return ok(data);
      } catch (e) {
        return err(e);
      }
    }
  );

  server.registerTool(
    'application_count',
    {
      description: 'Get the count of applications in a unit.',
      inputSchema: {
        unit: z.string().describe('Unit ID (required for normal users).'),
        contains: z.string().optional().describe('Filter by code substring (case insensitive).'),
      },
    },
    async ({ unit, contains }) => {
      try {
        const data = await coremgr.request('GET', '/api/v1/application/count', { params: { unit, contains } });
        return ok(data);
      } catch (e) {
        return err(e);
      }
    }
  );

  server.registerTool(
    'application_list',
    {
      description: 'List applications in a unit.',
      inputSchema: {
        unit: z.string().describe('Unit ID (required for normal users).'),
        contains: z.string().optional().describe('Filter by code substring.'),
        offset: z.number().int().optional().describe('Data offset (default 0).'),
        limit: z.number().int().optional().describe('Max items; 0 for all (default 100).'),
        sort: z.string().optional().describe('Sort key:order. Keys: code, created, modified, name.'),
      },
    },
    async ({ unit, contains, offset, limit, sort }) => {
      try {
        const data = await coremgr.request('GET', '/api/v1/application/list', {
          params: { unit, contains, offset, limit, sort },
        });
        return ok(data);
      } catch (e) {
        return err(e);
      }
    }
  );

  server.registerTool(
    'application_get',
    {
      description: 'Get details of a specific application.',
      inputSchema: {
        applicationId: z.string().describe('The application ID to retrieve.'),
      },
    },
    async ({ applicationId }) => {
      try {
        const data = await coremgr.request('GET', `/api/v1/application/${applicationId}`);
        return ok(data);
      } catch (e) {
        return err(e);
      }
    }
  );

  server.registerTool(
    'application_update',
    {
      description: 'Update an application. password is required when changing hostUri.',
      inputSchema: {
        applicationId: z.string().describe('The application ID to update.'),
        hostUri: z.string().optional().describe('New queue URI. Triggers reconnection.'),
        name: z.string().optional().describe('New display name.'),
        info: z.record(z.string(), z.unknown()).optional().describe('Other information (full replacement).'),
        ttl: z.number().int().optional().describe('AMQP message TTL in milliseconds.'),
        length: z.number().int().optional().describe('AMQP max queue length.'),
        format: z.enum(['json', 'protobuf']).optional().describe('Message format of queues that the broker sends to. Changes without reconnecting.'),
        password: z.string().optional().describe('New queue connection password (required when changing hostUri).'),
      },
    },
    async ({ applicationId, hostUri, name, info, ttl, length, format, password }) => {
      const dataFields = {};
      if (hostUri !== undefined) dataFields.hostUri = hostUri;
      if (name !== undefined) dataFields.name = name;
      if (info !== undefined) dataFields.info = info;
      if (ttl !== undefined) dataFields.ttl = ttl;
      if (length !== undefined) dataFields.length = length;
      if (format !== undefined) dataFields.format = format;
      if (password !== undefined) dataFields.password = password;
      try {
        await coremgr.request('PATCH', `/api/v1/application/${applicationId}`, { body: { data: dataFields } });
        return ok({ result: 'updated' });
      } catch (e) {
        return err(e);
      }
    }
  );

  server.registerTool(
    'application_delete',
    {
      description: 'Delete an application and all its resources.',
      inputSchema: {
        applicationId: z.string().describe('The application ID to delete.'),
      },
    },
    async ({ applicationId }) => {
      try {
        await coremgr.request('DELETE', `/api/v1/application/${applicationId}`);
        return ok({ result: 'deleted' });
      } catch (e) {
        return err(e);
      }
    }
  );

  server.registerTool(
    'application_stats',
    {
      description: 'Get queue statistics for an application (uldata, dldataResp, dldataResult queues).',
      inputSchema: {
        applicationId: z.string().describe('The application ID.'),
      },
    },
    async ({ applicationId }) => {
      try {
        const data = await coremgr.request('GET', `/api/v1/application/${applicationId}/stats`);
        return ok(data);
      } catch (e) {
        return err(e);
      }
    }
  );

  server.registerTool(
    'application_send_dldata',
    {
      description: 'Send downlink data to a device via an application.',
      inputSchema: {
        applicationId: z.string().describe('The application ID.'),
        deviceId: z.string().describe('Target device ID.'),
        payload: z.string().describe('Data payload in hexadecimal string format.'),
      },
    },
    async ({ applicationId, deviceId, payload }) => {
      try {
        await coremgr.request('POST', `/api/v1/application/${applicationId}/dldata`, {
          body: { data: { deviceId, payload } },
        });
        return ok({ result: 'sent' });
      } catch (e) {
        return err(e);
      }
    }
  );
}
