const readline = require("readline");

const { getSystemData } = require("./core/systemService");
const {
    handleCommand,
    getLastMessage,
} = require("./controllers/commandHandler");
const render = require("./ui/renderer");
const delay = require("./utils/delay");

const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});

readline.emitKeypressEvents(process.stdin);
process.stdin.setRawMode(true);

let isTyping = false;

rl.input.on("keypress", () => {
    isTyping = true;
});

rl.on("line", (input) => {
    isTyping = false;
    handleCommand(input);
    rl.prompt();
});

const start = async () => {
    rl.setPrompt("> ");
    rl.prompt();

    while (true) {
        if (!isTyping && rl.line.length === 0) {
            try {
                const data = await getSystemData();
                render(data, getLastMessage(), rl);
            } catch (err) {
                console.log("Error:", err.message);
            }
        }

        await delay(2000);
    }
};

start();
