import {
  type ApplicationCommandData,
  ApplicationCommandType,
  type ButtonInteraction,
  type CommandInteraction,
  type InteractionResponse,
} from 'discord.js';

type ApplicationCommandDataWithChannel = ApplicationCommandData & {
  channels?: string[];
};

export default abstract class Command {
  public name: string;
  public channels: string[];

  private raw: ApplicationCommandData;

  protected constructor(data: ApplicationCommandDataWithChannel) {
    this.name = data.name;
    this.channels = data.channels ?? [];
    this.raw = data;
  }

  public get data(): ApplicationCommandData {
    if (!this.raw.type || this.raw.type === ApplicationCommandType.ChatInput) {
      return {
        name: this.name,
        nameLocalizations: this.raw.nameLocalizations,
        description: this.raw.description,
        type: this.raw.type,
        options: this.raw.options,
      };
    }

    return {
      name: this.name,
      type: this.raw.type,
    };
  }

  public abstract run(interaction: CommandInteraction): Promise<void | InteractionResponse>;

  public button?(interaction: ButtonInteraction, args: string[]): Promise<void | InteractionResponse>;
}
