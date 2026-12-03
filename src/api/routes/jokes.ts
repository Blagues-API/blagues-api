import { type FastifyInstance, type FastifyRequest } from 'fastify';
import Jokes from '../../jokes';
import { Categories, CategoriesRefs } from '../../typings';
import { jokeById, jokesByKeywords, randomJoke, randomJokeByType } from '../../controllers';
import { BadRequest, JokeNotFound, NoContent, SearchRequestKeywordTooLong, SearchTooManyKeywords } from '../Errors';
import { type JokeIdRequest, type JokeTypeRequest, type OptionalDisallowRequest, type SearchRequest } from '../types';

// eslint-disable-next-line @typescript-eslint/require-await
export default async function jokesRoute(fastify: FastifyInstance): Promise<void> {
  fastify.route({
    url: '*',
    method: 'GET',
    handler: () => 'Check documentation: https://www.blagues-api.fr/',
  });

  fastify.route({
    url: '/count',
    method: 'GET',
    handler: async (_req: FastifyRequest, res) => {
      return res.code(200).send({
        count: Jokes.count,
      });
    },
  });

  fastify.route({
    url: '/types',
    method: 'GET',
    handler: async (_req: FastifyRequest, res) => {
      return res.code(200).send({
        count: Categories.length,
        accepted_types: Categories,
        keys: CategoriesRefs,
      });
    },
  });

  fastify.route({
    url: '/random',
    method: 'GET',
    onRequest: fastify.apiAuth,
    handler: async (req: OptionalDisallowRequest, res) => {
      const joke = randomJoke(req.query.disallow);
      if (joke.error) {
        return res.status(400).send(BadRequest);
      }
      if (!joke.response) {
        return res.status(404).send(NoContent);
      }
      return res.status(200).send(joke.response);
    },
  });

  fastify.route({
    url: '/type/:type/random',
    method: 'GET',
    onRequest: fastify.apiAuth,
    handler: async (req: JokeTypeRequest, res) => {
      const joke = randomJokeByType(req.params.type);
      if (joke.error) {
        return res.status(400).send(BadRequest);
      }
      return res.status(200).send(joke.response);
    },
  });

  fastify.route({
    url: '/id/:id',
    method: 'GET',
    onRequest: fastify.apiAuth,
    handler: async (req: JokeIdRequest, res) => {
      const joke = jokeById(Number(req.params.id));
      if (!joke) {
        return res.status(404).send(JokeNotFound);
      }
      return res.status(200).send(joke);
    },
  });

  fastify.route({
    url: '/search',
    method: 'GET',
    onRequest: fastify.apiAuth,
    handler: (req: SearchRequest, res) => {
      if (!req.query.query) {
        return res.status(400).send(BadRequest);
      }
      const keywords = Array.isArray(req.query.query) ? req.query.query : [req.query.query];
      if (keywords.length > 3) {
        return res.status(400).send(SearchTooManyKeywords);
      }
      if (keywords.some((keyword) => keyword.length > 64)) {
        return res.status(400).send(SearchRequestKeywordTooLong);
      }
      const joke = jokesByKeywords(keywords, req.query.disallow);
      if (!joke) {
        return res.status(404).send(JokeNotFound);
      }
      return res.status(200).send(joke);
    },
  });
};
