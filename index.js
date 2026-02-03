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

// ========= CONFIG (GANTI SESUAI SERVER KAMU) =========
const ADMIN_ROLE_ID = "1465638029023776929";
const CATEGORY_ID = "1465451776479203421";
const PANEL_CHANNEL_ID = "1465598842295685292";
const GIF_LOGO = "https://cdn.discordapp.com/attachments/1468055260567179345/1468056778100048044/3dgifmaker09091.gif";
// ====================================================

let ticketCount = 0;
const activeTickets = new Map();

// ================= READY =================
client.once("ready", async () => {
  console.log(`🔥 Bot online: ${client.user.tag}`);

  try {
    const panel = await client.channels.fetch(PANEL_CHANNEL_ID);
    if (!panel || !panel.isTextBased()) return;

    const messages = await panel.messages.fetch({ limit: 10 });

    const alreadyExist = messages.find(
      m => m.author.id === client.user.id && m.components.length > 0
    );

    if (alreadyExist) {
      console.log("✅ Panel ticket sudah ada, skip kirim ulang");
      return;
    }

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
    console.log("✅ Panel ticket berhasil dikirim");

  } catch (err) {
    console.error("❌ Error saat init panel:", err);
  }
});

// ================= INTERACTION =================
client.on("interactionCreate", async interaction => {
  if (!interaction.isButton()) return;

  const guild = interaction.guild;
  const user = interaction.user;

  // ---------- OPEN TICKET ----------
  if (interaction.customId === "open_ticket") {
    if (activeTickets.has(user.id)) {
      return interaction.reply({
        content: "❌ Kamu masih punya ticket yang aktif.",
        ephemeral: true
      });
    }

    ticketCount++;

    try {
      const channel = await guild.channels.create({
        name: `ticket-${ticketCount}`,
        type: ChannelType.GuildText,
        parent: CATEGORY_ID,
        permissionOverwrites: [
          { id: guild.id, deny: [PermissionsBitField.Flags.ViewChannel] },
          {
            id: user.id,
            allow: [
              PermissionsBitField.Flags.ViewChannel,
              PermissionsBitField.Flags.SendMessages
            ]
          },
          {
            id: ADMIN_ROLE_ID,
            allow: [
              PermissionsBitField.Flags.ViewChannel,
              PermissionsBitField.Flags.SendMessages
            ]
          }
        ]
      });

      activeTickets.set(user.id, channel.id);

      const ticketEmbed = new EmbedBuilder()
        .setTitle("🎟️ Ticket Dibuka")
        .setDescription(
          "👋 Halo\n\n" +
          "Silakan sampaikan keperluanmu di sini.\n" +
          "Admin akan segera merespon 😎"
        )
        .setColor(0x8e44ad)
        .setThumbnail(GIF_LOGO);

      const closeRow = new ActionRowBuilder().addComponents(
        new ButtonBuilder()
          .setCustomId("close_ticket")
          .setLabel("🔒 Tutup Ticket")
          .setStyle(ButtonStyle.Danger)
      );

      await channel.send({
        content:
          `🎟️ Ticket baru!\n` +
          `<@${user.id}> | <@&${ADMIN_ROLE_ID}>\n\n` +
          `🔔 Admin dipanggil 😎`,
        embeds: [ticketEmbed],
        components: [closeRow]
      });

      await interaction.reply({
        content: "✅ Ticket berhasil dibuat!",
        ephemeral: true
      });

    } catch (err) {
      console.error("❌ Error buat ticket:", err);
      interaction.reply({ content: "❌ Gagal buat ticket.", ephemeral: true });
    }
  }

  // ---------- CLOSE TICKET ----------
  if (interaction.customId === "close_ticket") {
    const channel = interaction.channel;

    try {
      await interaction.reply("🔒 Ticket ditutup, channel akan dihapus...");

      const userId = [...activeTickets.entries()]
        .find(([, chId]) => chId === channel.id)?.[0];

      if (userId) activeTickets.delete(userId);

      setTimeout(() => {
        channel.delete().catch(() => {});
      }, 3000);

    } catch (err) {
      console.error("❌ Error tutup ticket:", err);
    }
  }
});

// ================= LOGIN =================
client.login(process.env.TOKEN);      content: "✅ Ticket berhasil dibuat!",
      ephemeral: true
    });
  }

  // ===== CLOSE TICKET =====
  if (interaction.customId === "close_ticket") {
    const channel = interaction.channel;

    await interaction.reply("🔒 Ticket ditutup, channel akan dihapus...");

    const userId = [...activeTickets.entries()]
      .find(([, chId]) => chId === channel.id)?.[0];

    if (userId) activeTickets.delete(userId);

    setTimeout(() => channel.delete().catch(() => {}), 3000);
  }
});

client.login(process.env.TOKEN);
