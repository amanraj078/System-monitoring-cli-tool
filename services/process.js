const si = require("systeminformation");

async function getProcesses() {
    const data = await si.processes();

    return data.list.map((proc) => ({
        pid: proc.pid,
        name: proc.name,
        cpu: proc.cpu.toFixed(2),
        memory: proc.mem.toFixed(2),
    }));
}

async function getTopProcesses(limit = 10) {
    const data = await si.processes();

    return data.list
        .sort((a, b) => b.cpu - a.cpu)
        .slice(0, limit)
        .map((proc) => ({
            pid: proc.pid,
            name: proc.name,
            cpu: proc.cpu.toFixed(2),
            memory: proc.mem.toFixed(2),
        }));
}

async function searchProcesses(keyword) {
    const data = await si.processes();

    return data.list
        .filter((proc) =>
            proc.name.toLowerCase().includes(keyword.toLowerCase()),
        )
        .map((proc) => ({
            pid: proc.pid,
            name: proc.name,
            cpu: proc.cpu.toFixed(2),
            memory: proc.mem.toFixed(2),
        }));
}

module.exports = { getProcesses, getTopProcesses, searchProcesses };
