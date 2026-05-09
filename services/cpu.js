const si = require("systeminformation");

async function getCPUUsage() {
    const load = await si.currentLoad();

    return {
        usage: load.currentLoad.toFixed(2), // %
        user: load.currentLoadUser.toFixed(2),
        system: load.currentLoadSystem.toFixed(2),
        idle: load.currentLoadIdle.toFixed(2),
    };
}

module.exports = { getCPUUsage };
