const { getCPUUsage } = require("../services/cpu");
const { getMemoryUsage } = require("../services/memory");
const { getDiskUsage } = require("../services/disk");
const { getTopProcesses } = require("../services/process");

const getSystemData = async () => {
    const cpu = await getCPUUsage();
    const memory = await getMemoryUsage();
    const disk = await getDiskUsage();

    let processes = await getTopProcesses(10);
    processes = processes
        .sort((a, b) => parseFloat(b.cpu) - parseFloat(a.cpu))
        .slice(0, 5);

    return { cpu, memory, disk, processes };
};

module.exports = { getSystemData };
