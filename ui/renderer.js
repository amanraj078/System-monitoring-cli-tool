const readline = require("readline");
const chalk = require("chalk");

const renderCPU = require("./components/cpuView");
const renderMemory = require("./components/memoryView");
const renderDisk = require("./components/diskView");
const renderProcesses = require("./components/processTable");

const render = (data, lastMessage, rl) => {
    const output = [
        ...renderCPU(data.cpu),
        ...renderMemory(data.memory),
        ...renderDisk(data.disk),
        ...renderProcesses(data.processes),

        "\n===== STATUS =====",
        lastMessage
            ? chalk.yellow(lastMessage)
            : chalk.green("System running normally"),

        chalk.gray(`Last updated: ${new Date().toLocaleTimeString()}`),

        "\n" + chalk.gray("Commands: kill <pid> [force] | help | exit"),
    ];

    // 🔥 HARD RESET TERMINAL (this is the real fix)
    process.stdout.write("\x1Bc");

    // Draw fresh frame
    process.stdout.write(output.join("\n") + "\n");

    rl.prompt(true);
};

module.exports = render;
