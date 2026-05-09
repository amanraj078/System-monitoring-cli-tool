const Table = require("cli-table3");
const chalk = require("chalk");

const colorPercent = (value) => {
    if (value > 80) return chalk.red(value + "%");
    if (value > 50) return chalk.yellow(value + "%");
    return chalk.green(value + "%");
};

const renderProcesses = (processes) => {
    const table = new Table({
        head: ["PID", "Name", "CPU %", "MEM %"],
        colWidths: [10, 25, 10, 10],
    });

    processes.forEach((p) => {
        table.push([
            p.pid,
            p.name.length > 22 ? p.name.slice(0, 20) + "..." : p.name,
            colorPercent(Number(p.cpu)),
            colorPercent(Number(p.memory)),
        ]);
    });

    return ["\n===== TOP PROCESSES =====", table.toString()];
};

module.exports = renderProcesses;
