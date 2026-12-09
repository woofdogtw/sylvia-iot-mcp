import { z } from 'zod';
import * as coremgr from '../coremgr.js';

function ok(data) {
  return { content: [{ type: 'text', text: JSON.stringify(data, null, 2) }] };
}

function err(e) {
  return { content: [{ type: 'text', text: e.message || String(e) }], isError: true };
}

export function registerUnitTools(server) {
  server.registerTool(
    'unit_create',
    {
      description: 'Create a unit. The calling user becomes the owner.',
      inputSchema: {
        code: z.string().describe('Unit code, pattern [A-Za-z0-9][A-Za-z0-9-_]*. Lowercased.'),
        name: z.string().optional().describe('Display name.'),
        info: z.record(z.string(), z.unknown()).optional().describe('Other information.'),
      },
    },
    async ({ code, name, info }) => {
      try {
        const data = await coremgr.request('POST', '/api/v1/unit', {
          body: { data: { code, ...(name !== undefined && { name }), ...(info !== undefined && { info }) } },
        });
        return ok(data);
      } catch (e) {
        return err(e);
      }
    }
  );

  server.registerTool(
    'unit_count',
    {
      description: 'Get the count of units that the current user is a member of (the owner is a member). Administrators and managers count all units.',
      inputSchema: {
        contains: z.string().optional().describe('Filter by code substring (case insensitive).'),
      },
    },
    async ({ contains }) => {
      try {
        const data = await coremgr.request('GET', '/api/v1/unit/count', { params: { contains } });
        return ok(data);
      } catch (e) {
        return err(e);
      }
    }
  );

  server.registerTool(
    'unit_list',
    {
      description: 'List units that the current user is a member of (the owner is a member). Administrators and managers list all units.',
      inputSchema: {
        contains: z.string().optional().describe('Filter by code substring (case insensitive).'),
        offset: z.number().int().optional().describe('Data offset (default 0).'),
        limit: z.number().int().optional().describe('Max items; 0 for all (default 100).'),
        sort: z.string().optional().describe('Sort key:order. Keys: code, created, modified, name.'),
      },
    },
    async ({ contains, offset, limit, sort }) => {
      try {
        const data = await coremgr.request('GET', '/api/v1/unit/list', { params: { contains, offset, limit, sort } });
        return ok(data);
      } catch (e) {
        return err(e);
      }
    }
  );

  server.registerTool(
    'unit_get',
    {
      description: 'Get details of a specific unit, including members with their user IDs, accounts and names.',
      inputSchema: {
        unitId: z.string().describe('The unit ID to retrieve.'),
      },
    },
    async ({ unitId }) => {
      try {
        const data = await coremgr.request('GET', `/api/v1/unit/${unitId}`);
        return ok(data);
      } catch (e) {
        return err(e);
      }
    }
  );

  server.registerTool(
    'unit_update',
    {
      description: 'Update a unit\'s display name or info.',
      inputSchema: {
        unitId: z.string().describe('The unit ID to update.'),
        name: z.string().optional().describe('New display name.'),
        info: z.record(z.string(), z.unknown()).optional().describe('Other information (full replacement).'),
      },
    },
    async ({ unitId, name, info }) => {
      const dataFields = {};
      if (name !== undefined) dataFields.name = name;
      if (info !== undefined) dataFields.info = info;
      try {
        await coremgr.request('PATCH', `/api/v1/unit/${unitId}`, { body: { data: dataFields } });
        return ok({ result: 'updated' });
      } catch (e) {
        return err(e);
      }
    }
  );

  server.registerTool(
    'unit_delete',
    {
      description: 'Delete a unit and all its resources.',
      inputSchema: {
        unitId: z.string().describe('The unit ID to delete.'),
      },
    },
    async ({ unitId }) => {
      try {
        await coremgr.request('DELETE', `/api/v1/unit/${unitId}`);
        return ok({ result: 'deleted' });
      } catch (e) {
        return err(e);
      }
    }
  );

  server.registerTool(
    'unit_invite_create',
    {
      description:
        'Create an invitation code of a unit. Only the owner, administrators and managers can create invitations. The code is returned only once.',
      inputSchema: {
        unitId: z.string().describe('The unit ID.'),
        expiresIn: z.number().int().optional().describe('Seconds until the invitation expires, 1~2592000 (default 604800, 7 days).'),
        maxUses: z.number().int().optional().describe('Number of users who can join with this invitation, 1~1000 (default 1).'),
      },
    },
    async ({ unitId, expiresIn, maxUses }) => {
      const dataFields = {};
      if (expiresIn !== undefined) dataFields.expiresIn = expiresIn;
      if (maxUses !== undefined) dataFields.maxUses = maxUses;
      try {
        const data = await coremgr.request('POST', `/api/v1/unit/${unitId}/invite`, { body: { data: dataFields } });
        return ok(data);
      } catch (e) {
        return err(e);
      }
    }
  );

  server.registerTool(
    'unit_invite_list',
    {
      description: 'List invitations of a unit in the creation order (without codes).',
      inputSchema: {
        unitId: z.string().describe('The unit ID.'),
      },
    },
    async ({ unitId }) => {
      try {
        const data = await coremgr.request('GET', `/api/v1/unit/${unitId}/invite/list`);
        return ok(data);
      } catch (e) {
        return err(e);
      }
    }
  );

  server.registerTool(
    'unit_invite_delete',
    {
      description: 'Revoke an invitation of a unit.',
      inputSchema: {
        unitId: z.string().describe('The unit ID.'),
        inviteId: z.string().describe('The invitation ID to revoke.'),
      },
    },
    async ({ unitId, inviteId }) => {
      try {
        await coremgr.request('DELETE', `/api/v1/unit/${unitId}/invite/${inviteId}`);
        return ok({ result: 'deleted' });
      } catch (e) {
        return err(e);
      }
    }
  );

  server.registerTool(
    'unit_join',
    {
      description:
        'Join the unit of an invitation code as a member. Joining a unit that the user is already a member of does not use the invitation.',
      inputSchema: {
        code: z.string().describe('The invitation code.'),
      },
    },
    async ({ code }) => {
      try {
        const data = await coremgr.request('POST', '/api/v1/unit/join', { body: { data: { code } } });
        return ok(data);
      } catch (e) {
        return err(e);
      }
    }
  );

  server.registerTool(
    'unit_member_delete',
    {
      description:
        'Remove a member from a unit. The owner, administrators and managers can remove members, and members can remove themselves to leave the unit. The owner cannot be removed.',
      inputSchema: {
        unitId: z.string().describe('The unit ID.'),
        userId: z.string().describe('The member user ID (your own user ID to leave the unit).'),
      },
    },
    async ({ unitId, userId }) => {
      try {
        await coremgr.request('DELETE', `/api/v1/unit/${unitId}/member/${userId}`);
        return ok({ result: 'deleted' });
      } catch (e) {
        return err(e);
      }
    }
  );
}
