const si = require("systeminformation");

async function getMemoryUsage() {
    const mem = await si.mem();

    return {
        total: (mem.total / 1024 / 1024).toFixed(2), // MB
        used: (mem.used / 1024 / 1024).toFixed(2),
        free: (mem.free / 1024 / 1024).toFixed(2),
        available: (mem.available / 1024 / 1024).toFixed(2),
    };
}

module.exports = { getMemoryUsage };
