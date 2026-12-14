import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import container from "src/bootstrap/bootstrap.ts";
import { jwtData } from "src/config/types/jwtData.js";

export default async function (fastify: FastifyInstance) {
    fastify.get('/roles', {
        preHandler: [fastify.authenticate, fastify.hasPermission('roles:read')],
        schema: {
            summary: "Get all roles",
            tags: ["Roles"]
        }
    }, async (_request: FastifyRequest, reply: FastifyReply) => {
        try {
            const result = await container.auth.allRoles()
            if (result.ok) {
                reply.code(200).send(result)
            } else {
                reply.code(400).send(result.error.message)
            }
        } catch (err) {
            reply.code(400).send(err)
        }
    });
    fastify.get('/roles/:uuid', {
        preHandler: [fastify.authenticate, fastify.hasPermission('roles:read')],
        schema: {
            summary: "Get specific data of a role",
            tags: ["Roles"]
        }
    }, async (request: FastifyRequest, reply: FastifyReply) => {
        const { uuid } = request.params as { uuid: string }

        if (uuid !== (request.user as jwtData).uuid) {
            return reply.code(403).send({ ok: false, error: { message: 'Forbidden', code: 'ERR_PREHDL_FORBIDDEN' } })
        }

        try {
            const result = await container.auth.userRoles({ uuid })
            if (result.ok) {
                reply.code(200).send(result)
            } else {
                reply.code(400).send(result.error.message)
            }
        } catch (err) {
            reply.code(400).send(err)
        }
    });
}