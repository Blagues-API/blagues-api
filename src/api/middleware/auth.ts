import { type FastifyInstance, type FastifyPluginAsync, type FastifyReply, type FastifyRequest } from 'fastify';
import fp from 'fastify-plugin';
import jwt from 'jsonwebtoken';
import { AuthHeaderBadFormat, AuthHeaderInvalidToken, AuthHeaderMissing } from '../Errors';
import { type AuthPayload } from '../types';

declare module 'fastify' {
  interface FastifyRequest {
    auth: AuthPayload | null;
  }

  interface FastifyInstance {
    apiAuth: (request: FastifyRequest, reply: FastifyReply) => Promise<void>;
  }
}

// eslint-disable-next-line @typescript-eslint/require-await
const middleware: FastifyPluginAsync = async (fastify: FastifyInstance): Promise<void> => {
  fastify.decorateRequest('auth', null);

  fastify.decorate('apiAuth', async (request: FastifyRequest, reply: FastifyReply) => {
    const bearerToken = request.headers.authorization;
    if (!bearerToken) {
      return reply.code(401).send(AuthHeaderMissing);
    }
    if (bearerToken.slice(0, 7) !== 'Bearer ') {
      return reply.code(401).send(AuthHeaderBadFormat);
    }

    const token: string = bearerToken.split(' ')[1];

    try {
      request.auth = jwt.verify(token, process.env.JWT_TOKEN!) as AuthPayload;
    } catch {
      return reply.code(401).send(AuthHeaderInvalidToken);
    }
  });
};

export default fp(middleware);
