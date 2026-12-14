import { FastifyInstance, FastifyReply, FastifyRequest } from "fastify";
import container from "src/bootstrap/bootstrap.ts";
import { jwtData } from "src/config/types/jwtData.js";

export default async function (fastify: FastifyInstance) {
    fastify.get('/me', {
        preHandler: [fastify.authenticate, fastify.hasPermission('users:read')],
        schema: {
            summary: "Get this user related info. From its access token",
            tags: ["Users"]
        }
    }, async (request: FastifyRequest, reply: FastifyReply) => {
        const { uuid } = request.user as jwtData

        try {
            const result = await container.auth.me({ uuid })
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