import {
  ActivityType,
  Client,
  GatewayIntentBits,
  type GuildTextBasedChannel,
  type Interaction,
  InteractionType,
  type Message,
  type MessageReaction,
  type PartialMessage,
  type PartialMessageReaction,
  Partials,
  type PartialUser,
  type User,
} from 'discord.js';
import Jokes from '../jokes';
import prisma from '../prisma';
import { correctionsChannelId, suggestionsChannelId } from './constants';
import Dispatcher from './lib/dispatcher';
import { Summary, Stickys, Votes } from './modules';

export default class Bot extends Client {
  public dispatcher: Dispatcher;
  public stickys: Stickys;
  public summary: Summary;
  public votes: Votes;

  constructor() {
    super({
      partials: [Partials.Reaction],
      intents:
        GatewayIntentBits.Guilds
        | GatewayIntentBits.GuildMembers
        | GatewayIntentBits.GuildMessages
        | GatewayIntentBits.MessageContent
        | GatewayIntentBits.GuildMessageReactions,
    });

    this.dispatcher = new Dispatcher(this);
    this.stickys = new Stickys(this);
    this.summary = new Summary(this);
    this.votes = new Votes(this);

    this.once('ready', this.onReady.bind(this));
  }

  get available(): boolean {
    return !!this.readyAt;
  }

  async onReady(): Promise<void> {
    console.log(`${this.user!.tag} connecté !`);

    await this.dispatcher.register();
    await this.stickys.reload();

    this.registerEvents();
    this.refreshStatus();
  }

  async onInteractionCreate(interaction: Interaction): Promise<void> {
    if (interaction.type === InteractionType.ApplicationCommand) {
      return this.dispatcher.executeCommand(interaction);
    }

    if (interaction.isButton()) {
      if (interaction.customId === 'user_summary') {
        return this.summary.pendingUserDecisions(interaction);
      }

      if (interaction.customId.startsWith('cmd:')) {
        return this.dispatcher.executeCommandButton(interaction);
      }
    }
  }

  async onMessageCreate(message: Message | PartialMessage): Promise<void> {
    if (!message.inGuild()) return;
    if (!(message.channelId in this.stickys.messages)) return;
    if (message.author.id != this.user!.id) {
      if (message.deletable) await message.delete();
      return;
    }
    return this.stickys.run(message);
  }

  async onMessageDelete(message: Message | PartialMessage): Promise<void> {
    if (!message.inGuild()) return;
    if (message.author && message.author.id !== this.user!.id) return;
    if (![correctionsChannelId, suggestionsChannelId].includes(message.channelId)) return;
    if (!message.embeds[0]?.author) return;

    const proposal = await prisma.proposal.findUnique({
      where: { message_id: message.id },
      include: {
        corrections: suggestionsChannelId === message.channelId,
      },
    });

    if (!proposal) return;

    await prisma.proposal.delete({
      where: {
        id: proposal.id,
      },
    });

    if (proposal.corrections?.length) {
      const correctionsChannel = message.guild.channels.resolve(correctionsChannelId) as GuildTextBasedChannel;
      for (const correction of proposal.corrections) {
        if (!correction.message_id) continue;

        const fetchedMessage = await correctionsChannel.messages.fetch(correction.message_id).catch(() => null);
        if (fetchedMessage?.deletable) await fetchedMessage.delete().catch(() => null);
      }
    }
  }

  async onMessageReactionAdd(reaction: MessageReaction | PartialMessageReaction, user: User | PartialUser) {
    return this.votes.run(reaction, user);
  }

  registerEvents(): void {
    this.on('interactionCreate', this.onInteractionCreate.bind(this));
    this.on('messageCreate', this.onMessageCreate.bind(this));
    this.on('messageDelete', this.onMessageDelete.bind(this));
    this.on('messageReactionAdd', this.onMessageReactionAdd.bind(this));
  }

  refreshStatus() {
    this.user!.setActivity(`les ${Jokes.count} blagues`, {
      type: ActivityType.Watching,
    });
  }

  async start(): Promise<void> {
    if (process.env.BOT_SERVICE !== 'true') {
      return console.log('Bot service désactivé');
    }
    if (!process.env.BOT_TOKEN) {
      return console.log('Bot non lancé car aucun token n\'a été défini');
    }

    await this.login(process.env.BOT_TOKEN);
  }
}

declare module 'discord.js' {
  interface Client {
    dispatcher: Dispatcher;
    stickys: Stickys;
    summary: Summary;
    votes: Votes;

    refreshStatus(): void;
  }
}
