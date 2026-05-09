const readline = require("readline");
const chalk = require("chalk");
const Table = require("cli-table3");

const { getCPUUsage } = require("./services/cpu");
const { getMemoryUsage } = require("./services/memory");
const { getDiskUsage } = require("./services/disk");
const { getTopProcesses } = require("./services/process");
const { killProcess } = require("./services/kill");
const delay = require("./utils/delay");

// GLOBAL STATE
let lastMessage = "";
let isTyping = false;

function colorPercent(value) {
    if (value > 80) return chalk.red(value + "%");
    if (value > 50) return chalk.yellow(value + "%");
    return chalk.green(value + "%");
}

// READLINE
const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
});

readline.emitKeypressEvents(process.stdin);
process.stdin.setRawMode(true);

// BETTER TYPING DETECTION
rl.input.on("keypress", () => {
    isTyping = true;
});

rl.on("line", (input) => {
    isTyping = false;

    const [command, value, option] = input.trim().split(" ");

    if (command === "kill") {
        if (!value || isNaN(value)) {
            lastMessage = "Invalid PID";
            return;
        }

        const pid = Number(value);

        try {
            if (option === "force") {
                process.kill(pid, "SIGKILL");
                lastMessage = `Process ${pid} force killed`;
            } else {
                const result = killProcess(pid);
                lastMessage = result.message;
            }
        } catch (err) {
            lastMessage = err.message;
        }
    } else if (command === "exit") {
        console.log("Exiting...");
        process.exit(0);
    } else if (command === "help") {
        lastMessage = "Commands: kill <pid> [force], exit, help";
    } else {
        lastMessage = "Unknown command (type 'help')";
    }

    rl.prompt();
});

// RENDER FUNCTION (KEY FIX)
function render(lines) {
    // Hide current input line
    readline.cursorTo(process.stdout, 0);
    readline.clearLine(process.stdout, 0);

    // Move to top
    readline.cursorTo(process.stdout, 0, 0);
    readline.clearScreenDown(process.stdout);

    // Draw UI
    process.stdout.write(lines.join("\n") + "\n");

    // Re-show prompt
    rl.prompt(true);
}

// MAIN LOOP
async function monitor() {
    rl.setPrompt("> ");
    rl.prompt();

    while (true) {
        if (!isTyping && rl.line.length === 0) {
            try {
                const cpu = await getCPUUsage();
                const memory = await getMemoryUsage();
                const disk = await getDiskUsage();
                const processes = (await getTopProcesses(10))
                    .sort((a, b) => parseFloat(b.cpu) - parseFloat(a.cpu))
                    .slice(0, 5);

                const output = [];

                output.push("===== CPU =====");
                output.push(`Usage: ${colorPercent(parseFloat(cpu.usage))}`);
                output.push(
                    `User: ${cpu.user}% | System: ${cpu.system}% | Idle: ${cpu.idle}%`,
                );

                output.push("\n===== MEMORY =====");
                output.push(`Used: ${memory.used} MB / ${memory.total} MB`);
                output.push(
                    `Free: ${memory.free} MB | Available: ${memory.available} MB`,
                );

                output.push("\n===== DISK =====");
                disk.forEach((d) => {
                    const usage = Number(d.use);
                    const barLength = 20;
                    const filled = Math.round((usage / 100) * barLength);
                    const bar =
                        "█".repeat(filled) + "-".repeat(barLength - filled);

                    output.push(
                        `${d.filesystem} [${chalk.cyan(bar)}] ${colorPercent(usage)}`,
                    );
                });

                const table = new Table({
                    head: ["PID", "Name", "CPU %", "MEM %"],
                    colWidths: [10, 25, 10, 10],
                });
                processes.forEach((p) => {
                    table.push([
                        p.pid,
                        p.name.length > 22
                            ? p.name.slice(0, 20) + "..."
                            : p.name,
                        colorPercent(Number(p.cpu)),
                        colorPercent(Number(p.memory)),
                    ]);
                });

                output.push("\n===== TOP PROCESSES =====");
                output.push(table.toString());

                output.push("\n===== STATUS =====");
                output.push(
                    lastMessage
                        ? chalk.yellow(lastMessage)
                        : chalk.green("System running normally"),
                );

                output.push(
                    chalk.gray(
                        `Last updated: ${new Date().toLocaleTimeString()}`,
                    ),
                );

                output.push(
                    "\n" +
                        chalk.gray(
                            "Commands: kill <pid> [force] | help | exit",
                        ),
                );

                render(output);
            } catch (err) {
                render(["Error: " + err.message]);
            }
        }

        await delay(2000);
    }
}

// START
monitor();
