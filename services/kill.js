function killProcess(pid) {
    try {
        process.kill(pid);
        return { success: true, message: `Process ${pid} terminated` };
    } catch (error) {
        return {
            success: false,
            message: error.message,
        };
    }
}

module.exports = { killProcess };
