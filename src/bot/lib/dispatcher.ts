import { type ApplicationCommandData, type ButtonInteraction, channelMention, type Client, type CommandInteraction } from 'discord.js';
import type Command from './command';

import { correctionsChannelId, guildId, suggestionsChannelId } from '../constants';
import { interactionInfo } from '../utils';

import requireAll from 'require-all';
import path from 'node:path';

interface CommandFile { default: ConstructableCommand }

type ConstructableCommand = new () => Command;

export default class Dispatcher {
  public commands: Command[] = [];

  constructor(private client: Client) {
    this.loadCommands();
  }

  public get commandsData(): ApplicationCommandData[] {
    return this.commands.map((command: Command) => command.data);
  }

  public async executeCommand(interaction: CommandInteraction): Promise<void> {
    const command = this.commands.find((cmd: Command) => cmd.name === interaction.commandName);

    if (!command) {
      await interaction.reply('Commande inexistante !');

      await interaction.guild?.commands.delete(interaction.commandId);
      return;
    }

    if (command.channels?.includes(suggestionsChannelId) && !command.channels.includes(interaction.channelId)) {
      await interaction.reply(
        interactionInfo(
          `Vous ne pouvez pas approuver une suggestion ou une correction en dehors des salons ${channelMention(
            suggestionsChannelId,
          )} et ${channelMention(correctionsChannelId)}.`,
        ),
      );
      return;
    }

    try {
      await command.run(interaction);
    } catch (error) {
      console.error('[Bot error]', error);
    }
  }

  public async executeCommandButton(interaction: ButtonInteraction): Promise<void> {
    const match = interaction.customId.match(/cmd:([^:]+)(?::(.*))?$/) as [string, string | undefined] | null;
    if (!match) return;

    const [, commandName, args = ''] = match;

    const command = this.commands.find((cmd: Command) => cmd.name === commandName);
    if (!command) return;

    if (!command.button) return;

    try {
      await command.button(interaction, args.split(':'));
    } catch (error) {
      console.error('[Bot error]', error);
    }
  }

  loadCommands() {
    const directoryFiles = requireAll({
      dirname: path.join(__dirname, '../commands'),
    });
    const commandsFiles = Object.values<CommandFile>(directoryFiles);
    this.commands = commandsFiles.map(({ default: commandFile }) => {
      return new commandFile();
    });
  }

  public async register(): Promise<void> {
    const guild = this.client.guilds.cache.get(guildId);
    if (!guild) return;

    await guild.commands.set(this.commandsData);

    await guild.members.fetch();
  }
}
