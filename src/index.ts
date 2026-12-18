import { App } from "@slack/bolt";
import { config } from "dotenv";

const dotenvResult = config();
if (dotenvResult.error) {
    throw new Error(`Could not load .env from the current working directory: ${dotenvResult.error.message}`);
}

const token = process.env.SLACK_BOT_TOKEN;
const signingSecret = process.env.SLACK_SIGNING_SECRET;

if (!token || !signingSecret) {
    const missing = [
        !token && "SLACK_BOT_TOKEN",
        !signingSecret && "SLACK_SIGNING_SECRET",
    ].filter(Boolean).join(" and ");
    throw new Error(`Missing ${missing}. Add them to the .env file in the process working directory or set them in the environment.`);
}

const app = new App({
    token,
    signingSecret,
});

(async () => {

    app.event("member_joined_channel", async ({ event, say }) => {
        if(event.channel === process.env.CHANNEL_ID) {
            await say(`Welcome to the jupiterian-space, <@${event.user}>!`);
        }
    });

    await app.start(process.env.PORT || 3000);
    app.logger.info("Jupiterian is alive!");
})();