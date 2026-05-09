const chalk = require("chalk");

const renderDisk = (disk) => {
    const output = ["\n===== DISK ====="];

    disk.forEach((d) => {
        const usage = Number(d.use);
        const barLength = 20;
        const filled = Math.round((usage / 100) * barLength);
        const bar = "█".repeat(filled) + "-".repeat(barLength - filled);

        output.push(`${d.filesystem} [${chalk.cyan(bar)}] ${usage}%`);
    });

    return output;
};

module.exports = renderDisk;
