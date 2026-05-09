const renderMemory = (memory) => [
    "\n===== MEMORY =====",
    `Used: ${memory.used} MB / ${memory.total} MB`,
    `Free: ${memory.free} MB | Available: ${memory.available} MB`,
];

module.exports = renderMemory;
