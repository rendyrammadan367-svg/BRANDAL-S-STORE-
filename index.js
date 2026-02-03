const {
  Client,
  GatewayIntentBits,
  ActionRowBuilder,
  ButtonBuilder,
  ButtonStyle,
  EmbedBuilder,
  ChannelType,
  PermissionsBitField
} = require("discord.js");

const client = new Client({
  intents: [GatewayIntentBits.Guilds]
});

// ========= CONFIG (GANTI DI SINI) =========
const ADMIN_ROLE_ID = "1465638029023776929";      // ROLE ADMIN
const CATEGORY_ID = "1465451776479203421";        // CATEGORY TICKET
const PANEL_CHANNEL_ID = "1465598842295685292";   // CHANNEL PANEL TOMBOL
const GIF_LOGO = "https://cdn.discordapp.com/attachments/1468055260567179345/1468056778100048044/3dgifmaker09091.gif?ex=6982a1eb&is=6981506b&hm=c2b1cd5ab0f121f91c671e20dd2716ddbe507c20a1ddcdec74e63f95aedb96a1&";            // GIF KECIL (TENOR)
// =========================================

let ticketCount = 0;
const activeTickets = new Map(); // anti double ticket

client.once("ready", async () => {
  console.log(`🔥 Bot online: ${client.user.tag}`);

  const panel = await client.channels.fetch(PANEL_CHANNEL_ID);

  const panelEmbed = new EmbedBuilder()
    .setTitle("🎟️ Brandals Store — Ticket")
    .setDescription(
      "Butuh bantuan atau mau order?\n\n" +
      "Klik tombol di bawah buat buka ticket 👇\n\n" +
      "Santai aja, admin bakal nyaut 😎"
    )
    .setColor(0x8e44ad);

  const row = new ActionRowBuilder().addComponents(
    new ButtonBuilder()
      .setCustomId("open_ticket")
      .setLabel("🎟️ Buka Ticket")
      .setStyle(ButtonStyle.Primary)
  );

  await panel.send({ embeds: [panelEmbed], components: [row] });
});

client.on("interactionCreate", async interaction => {
  if (!interaction.isButton()) return;

