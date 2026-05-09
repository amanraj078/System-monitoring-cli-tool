const chalk = require("chalk");

const colorPercent = (value) => {
    if (value > 80) return chalk.red(value + "%");
    if (value > 50) return chalk.yellow(value + "%");
    return chalk.green(value + "%");
};

const renderCPU = (cpu) => [
    "===== CPU =====",
    `Usage: ${colorPercent(parseFloat(cpu.usage))}`,
    `User: ${cpu.user}% | System: ${cpu.system}% | Idle: ${cpu.idle}%`,
];

module.exports = renderCPU;
