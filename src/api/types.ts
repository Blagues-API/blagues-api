import { type FastifyRequest } from 'fastify';
import { type ReplyGenericInterface } from 'fastify/types/reply';

export interface AuthPayload {
  user_id: string;
  limit: 100;
  key: string;
  created_at: string;
}

export interface RegenerateReply extends ReplyGenericInterface {
  token_key: string;
  token: string;
}

export type OptionalDisallowRequest = FastifyRequest<{
  Querystring: { disallow?: string[] };
}>;

export type JokeIdRequest = FastifyRequest<{
  Params: { id: string };
}>;

export type JokeTypeRequest = FastifyRequest<{
  Params: { type: string };
}>;

export type DashboardAuthLogin = FastifyRequest<{
  Body: { code: string };
}>;

export type DashboardAuthUser = FastifyRequest<{
  Headers: { Authorization: `Bearer ${string}` };
}>;

export type RegenerateRequest = FastifyRequest<{
  Body: { key: string };
}>;

export type SearchRequest = FastifyRequest<{
  Querystring: { query: string | string[]; disallow?: string[] };
}>;
