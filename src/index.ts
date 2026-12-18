import { App } from "@slack/bolt";
import { config } from "dotenv";

config(); // fine if .env doesn't exist; we validate below

const token = process.env.SLACK_BOT_TOKEN;
const signingSecret = process.env.SLACK_SIGNING_SECRET;

if (!token || !signingSecret) {
    const missing = [
        !token && "SLACK_BOT_TOKEN",
        !signingSecret && "SLACK_SIGNING_SECRET",
    ].filter(Boolean).join(" and ");
    throw new Error(`Missing ${missing}. Add them to .env or set them in the environment.`);
}

const app = new App({ token, signingSecret });

app.event("member_joined_channel", async ({ event, client }) => {
    if (event.channel !== process.env.CHANNEL_ID) return;

    await client.chat.postMessage({
        channel: event.channel,
        text: `Welcome <@${event.user}>!`,
        blocks: [
            {
                type: "section",
                text: { type: "mrkdwn", text: `Welcome <@${event.user}>! 🪐 I'm the Jupiterian.` },
            },
            {
                type: "actions",
                elements: [
                    {
                        type: "button",
                        text: { type: "plain_text", text: "Tell me about Jupiter!" },
                        action_id: "jupiter_button",
                    },
                ],
            },
        ],
    });
});

app.action("jupiter_button", async ({ ack, body, client }) => {
    await ack();
    if (!body.channel) return;

    const text = `Hey <@${body.user.id}>! On Jupiter, my friends and I fly around all day through huge colorful clouds. A day there lasts only ~10 hours, and my home has a storm bigger than Earth! But here I love the greenery, open sky and water. Want to know more about Jupiter?`;

    await client.chat.postMessage({
        channel: body.channel.id,
        text, // fallback
        blocks: [
            { type: "section", text: { type: "mrkdwn", text } }, // <-- this makes the text visible
            {
                type: "actions",
                elements: [
                    {
                        type: "button",
                        text: { type: "plain_text", text: "Yes, Please!" },
                        action_id: "positive",
                    },
                    {
                        type: "button",
                        text: { type: "plain_text", text: "No!" },
                        action_id: "negative",
                    },
                ],
            },
        ],
    });
});

app.action("positive", async ({ ack, body, client }) => {
    await ack();
    if (!body.channel) return;

    await client.chat.postMessage({
        channel: body.channel.id,
        text: `Great! Jupiter is the largest planet in our solar system. It has a strong magnetic field and dozens of moons. The Great Red Spot is a giant storm that has been raging for centuries. Jupiter is mostly hydrogen and helium, and it spins so fast that it bulges at the equator and flattens at the poles. It's a fascinating place! 🪐`,
    });
});

app.action("negative", async ({ ack, body, client }) => {
    await ack();
    if (!body.channel) return;

    await client.chat.postMessage({
        channel: body.channel.id,
        text: `No worries! If you ever want to learn more about Jupiter, just click the button again! 🚀`,
    });
});

const facts = [
  "A day on Jupiter lasts only about 10 hours!",
  "Jupiter has more than 90 known moons.",
  "Jupiter is so big that all other planets could fit inside it.",
  "Jupiter's Great Red Spot is a storm larger than Earth.",
  "Jupiter has faint rings, just like Saturn."
];

app.command("/jupiter-fact", async ({ ack, say }) => {
    await ack();
    const fact = facts[Math.floor(Math.random() * facts.length)] ?? "Jupiter is huge! 🪐";
    await say(fact);
});

app.command("/weight", async ({ command, ack, respond }) => {
    await ack();
    const kg = parseFloat(command.text);

    if (isNaN(kg)) {
        await respond("Tell me your weight like this: `/weight 50`");
        return;
    }

    await respond({
        response_type: "in_channel",
        text: `On Jupiter you'd weigh about *${(kg * 2.4).toFixed(1)} kg*! 🏋️ No wonder I fly instead of walk.`,
    });
});


const moons: Record<string, { fact: string; image: string }> = {
    io: {
        fact: "Io is the most volcanically active place in the solar system, with hundreds of volcanoes!",
        image: "https://thumb.wikimedia.org/wikipedia/commons/thumb/0/07/Io_highest_resolution_natural_color.png/960px-Io_highest_resolution_natural_color.png",
    },
    europa: {
        fact: "Europa has a huge salty ocean hiding under its icy shell. Maybe something swims there!",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcRtRDaDj66sScn08gloFfwDQk2JeG3xocggFyF1NN89tQ&s=10",
    },
    ganymede: {
        fact: "Ganymede is the biggest moon in the solar system, even bigger than Mercury!",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQI6zOjQbAYaAsxDpwBvuWvfDFo8MXvVN8za3jjsL0MjQ&s",
    },
    callisto: {
        fact: "Callisto is covered in craters and has one of the oldest surfaces we know of.",
        image: "https://encrypted-tbn0.gstatic.com/images?q=tbn:ANd9GcQhtCGZ_QqgATkT2YCdlP-R7psQVchSxXoQow3Uty5jhw&s=10",
    },
};

app.command("/moon", async ({ command, ack, respond }) => {
    await ack();
    const name = command.text.trim().toLowerCase();
    const moon = moons[name];

    if (!moon) {
        await respond(`I know these moons: ${Object.keys(moons).join(", ")}. Try \`/moon io\``);
        return;
    }

    await respond({
        response_type: "in_channel",
        text: moon.fact,
        blocks: [
            { type: "section", text: { type: "mrkdwn", text: `*${name.toUpperCase()}*\n${moon.fact}` } },
            { type: "image", image_url: moon.image, alt_text: name },
        ],
    });
});


(async () => {
    await app.start(Number(process.env.PORT) || 3000);
    app.logger.info("Jupiterian is alive!");
})();