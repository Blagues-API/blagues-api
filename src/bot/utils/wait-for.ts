import {
  type ButtonInteraction,
  type ComponentType,
  type Message,
  type MessageComponentType,
  type StringSelectMenuInteraction,
  type User,
} from 'discord.js';
import { interactionInfo } from './embeds';

interface WaitForInteractionOptions<T extends MessageComponentType> {
  componentType: T;
  message: Message<true>;
  user: User;
  idle?: number;
}

type WaitForInteraction<T> = T extends WaitForInteractionOptions<ComponentType.Button>
  ? ButtonInteraction<'cached'>
  : T extends WaitForInteractionOptions<ComponentType.StringSelect>
    ? StringSelectMenuInteraction<'cached'>
    : never;

export async function waitForInteraction<T extends WaitForInteractionOptions<MessageComponentType>>(options: T) {
  return new Promise<WaitForInteraction<T> | null>((resolve, reject) => {
    const { componentType, message, user, idle = 10_000 } = options;
    const collector = message
      .createMessageComponentCollector({
        componentType,
        idle,
      });
    collector.on('collect', async (interaction: WaitForInteraction<T>) => {
      if (interaction.user.id !== user.id) {
        await interaction.reply(interactionInfo('Vous n\'êtes pas autorisé à interagir avec ce message.'));
        return;
      }
      collector.stop('resolved');
      resolve(interaction);
    });
    collector.once('end', (_interactions, reason) => {
      if (reason === 'idle') return resolve(null);
      if (reason === 'resolved') return;
      // eslint-disable-next-line @typescript-eslint/prefer-promise-reject-errors
      reject(reason);
    });
  });
}
