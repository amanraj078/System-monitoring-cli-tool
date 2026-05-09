const si = require("systeminformation");

async function getDiskUsage() {
    const disks = await si.fsSize();

    return disks.map((disk) => ({
        filesystem: disk.fs,
        size: (disk.size / 1024 / 1024 / 1024).toFixed(2), // GB
        used: (disk.used / 1024 / 1024 / 1024).toFixed(2),
        available: ((disk.size - disk.used) / 1024 / 1024 / 1024).toFixed(2),
        use: disk.use.toFixed(2), // %
    }));
}

module.exports = { getDiskUsage };
