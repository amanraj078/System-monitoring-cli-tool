const { killProcess } = require("../services/kill");

let lastMessage = "";

const handleCommand = (input) => {
    const [command, value, option] = input.trim().split(" ");

    try {
        if (command === "kill") {
            if (!value || isNaN(value)) {
                lastMessage = "Invalid PID";
                return;
            }

            const pid = Number(value);

            if (option === "force") {
                process.kill(pid, "SIGKILL");
                lastMessage = `Process ${pid} force killed`;
            } else {
                const result = killProcess(pid);
                lastMessage = result.message;
            }
        } else if (command === "exit") {
            process.exit(0);
        } else if (command === "help") {
            lastMessage = "Commands: kill <pid> [force], exit, help";
        } else {
            lastMessage = "Unknown command";
        }
    } catch (err) {
        lastMessage = err.message;
    }
};

const getLastMessage = () => lastMessage;

module.exports = { handleCommand, getLastMessage };
