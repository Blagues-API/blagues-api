import { constants as fsConstants, promises as fs } from 'node:fs';
import { type Correction, type Joke, type ProposalSuggestion } from './typings';
import path from 'node:path';

import { AsyncQueue } from '@sapphire/async-queue';

class JokesLoader {
  public count: number;
  public list: Joke[];

  private loader: AsyncQueue;

  constructor() {
    this.count = 0;
    this.list = [];

    this.loader = new AsyncQueue();

    void this.init();
  }

  public async mergeJoke(
    proposal: Correction | (ProposalSuggestion & { type: 'SUGGESTION' }),
  ): Promise<{ success: boolean; joke_id?: number; error?: string }> {
    const jokesPath = path.join(__dirname, '../data/blagues.json');
    const req = await this.checkAccess(jokesPath);

    if (!req.success) return req;

    try {
      await this.loader.wait();

      const rawData = await fs.readFile(jokesPath, 'utf8');
      const jokes = (rawData.length > 0 ? JSON.parse(rawData) : []) as Joke[];

      const index
        = proposal.type === 'CORRECTION'
          ? jokes.findIndex((joke) => joke.id === proposal.suggestion.joke_id!)
          : jokes.length;
      if (index === -1) return { success: false, error: `La blague n'a pas été trouvée.` };

      const joke_id = proposal.type === 'CORRECTION' ? proposal.suggestion.joke_id! : (jokes.at(-1)?.id ?? 0) + 1;
      const joke = {
        id: joke_id,
        type: proposal.joke_type,
        joke: proposal.joke_question,
        answer: proposal.joke_answer,
      } as Joke;
      jokes.splice(index, proposal.type === 'CORRECTION' ? 1 : 0, joke);

      this.list = jokes;
      this.count = jokes.length;

      await fs.writeFile(jokesPath, JSON.stringify(jokes, null, 2));

      return { success: true, joke_id };
    } catch (error) {
      console.log('Error:', error);
      return { success: false, error: `Une erreur s'est produite lors de l'ajout de la blague.` };
    } finally {
      this.loader.shift();
    }
  }

  public async deleteJoke(joke: Joke): Promise<{ success: boolean; joke_id?: number; error?: string }> {
    const jokesPath = path.join(__dirname, '../data/blagues.json');
    const req = await this.checkAccess(jokesPath);

    if (!req.success) return req;

    try {
      await this.loader.wait();

      const rawData = await fs.readFile(jokesPath, 'utf8');
      const jokes = (rawData.length > 0 ? JSON.parse(rawData) : []) as Joke[];
      const deleteIndex = jokes.findIndex((j) => j.id === joke.id);
      if (deleteIndex === -1) return { success: false, error: `La blague n'a pas été trouvée.` };

      jokes.splice(deleteIndex, 1);

      this.list = jokes;
      this.count = jokes.length;

      await fs.writeFile(jokesPath, JSON.stringify(jokes, null, 2));

      return { success: true };
    } catch (error) {
      console.log('Error:', error);
      return { success: false, error: `Une erreur s'est produite lors de la suppression de la blague.` };
    } finally {
      this.loader.shift();
    }
  }

  private async init() {
    try {
      const jokesPath = path.join(__dirname, '../data/blagues.json');
      const req = await this.checkAccess(jokesPath);

      if (!req.success) return req;

      const rawData = await fs.readFile(jokesPath, 'utf8');
      const jokes = (rawData.length > 0 ? JSON.parse(rawData) : []) as Joke[];
      this.list = jokes;
      this.count = jokes.length;
    } catch (error) {
      console.error(error);
    }
  }

  private async checkAccess(path: string) {
    try {
      await fs.access(path, fsConstants.R_OK | fsConstants.W_OK);
      return { success: true };
    } catch (error) {
      console.log('Missing access', error);
      return { success: false, error: `Il semblerait que le fichier de blagues soit inaccessible ou inexistant.` };
    }
  }
}

export default new JokesLoader();
