# Node.js System Monitor CLI

I built this because I wanted to understand what's actually happening inside my machine while code runs — not just rely on Activity Monitor or Task Manager as a black box. So I wrote my own.

It's a real-time terminal dashboard built with Node.js that shows CPU, memory, disk usage, and running processes — and lets you kill them too. Refreshes every 2 seconds, right in your terminal.

---

## What it does

- Live CPU breakdown — user, system, and idle time
- Memory stats — total, used, free, and available (yes, available and free are different)
- Disk usage with visual bar indicators per mount
- Top processes sorted by CPU consumption
- Kill processes directly from the CLI — graceful or force
- Auto-refreshes every 2 seconds with a clean full-screen render

---

## Getting started

```bash
npm install
node index.js
```

### Commands you can run while it's live

```
kill <pid>          # sends SIGTERM — graceful termination
kill <pid> force    # sends SIGKILL — forceful termination
help                # shows available commands
exit                # exits the monitor
```

---

## Architecture

The project follows a layered architecture to enforce separation of concerns. Each layer has a clearly defined responsibility

```
monitor/
├── index.js                  # Entry point — runs the loop, ties everything together
├── core/
│   └── systemService.js      # Aggregates and transforms raw data before it hits the UI
├── controllers/
│   └── commandHandler.js     # Handles everything the user types
├── services/                 # One file per metric — each does one thing
│   ├── cpu.js
│   ├── memory.js
│   ├── disk.js
│   ├── process.js
│   └── kill.js
├── ui/
│   ├── renderer.js           # Clears terminal, composes and renders the full frame
│   └── components/
│       ├── cpuView.js
│       ├── memoryView.js
│       ├── diskView.js
│       └── processTable.js
└── utils/
    └── delay.js
```

---

## Data Flow

```
systeminformation → services → core → UI → terminal
                        ↓
                 controllers (user input)
```

Each layer has one job:

- **Services** fetch raw metrics from the OS — one file per metric, no mixing
- **Core (`systemService.js`)** aggregates, sorts, and shapes the data. The UI never touches raw data
- **Controllers** handle what the user types — completely decoupled from rendering
- **UI components** each render exactly one section of the dashboard
- **`index.js`** runs the polling loop and keeps everything in sync

I made sure the UI layer is dumb on purpose — it just renders what it's given. All the logic lives in core and services.

---

## Libraries I used

| Library | Why |
|---|---|
| `systeminformation` | Gives clean, cross-platform access to OS metrics — CPU, memory, disk, processes |
| `cli-table3` | Makes the process list readable as a proper table |
| `chalk` | Colors help communicate load at a glance — green, yellow, red |
| `readline` | Node's built-in for handling live keyboard input |

---

## Core OS concepts

**CPU usage isn't a snapshot — it's a delta.**
You can't ask the OS "how busy is the CPU right now" and get a meaningful number. You sample twice, compare the difference in idle vs active ticks, and derive usage from that. That's why there's a 2-second interval — it's not arbitrary, it's the sampling window.

**Available memory ≠ free memory.**
Free memory is literally unused. Available memory includes memory that's currently used for cache/buffers but can be reclaimed immediately if a process needs it. The number that actually matters for "how much can I use" is available, not free.

**User space vs kernel space.**
Node.js runs in user space — it can't directly touch hardware or memory. Everything goes through system calls. Libraries like `systeminformation` abstract this, but under the hood they're making the same OS calls that any systems tool would make.

**PIDs and signals.**
Every process gets a unique PID. To terminate one, you send it a signal. SIGTERM (graceful) gives it time to clean up. SIGKILL is immediate and cannot be caught or ignored by the process.

---

## Design Decisions and Tradeoffs

**`systeminformation` over native bindings**
I could've written C bindings or parsed `/proc` directly on Linux, but that would've killed cross-platform support and added a lot of complexity for marginal gains. `systeminformation` gives consistent data across macOS, Linux, and Windows. Worth it.

**Full-screen re-render instead of diff-based updates**
I reset the terminal with `\x1Bc` each cycle instead of tracking what changed and updating only those parts. It's simpler and avoids partial render bugs. The tradeoff is a slight flicker on some terminals. For a v1, I'll take the flicker. Something like `blessed` would fix this in a future version.

**Sampling every 2 seconds**
Real-time sounds nice but it's expensive and often misleading. 2 seconds is enough to catch meaningful trends without hammering the CPU just to monitor the CPU. Short spikes will be missed — I'm okay with that.

**Layered architecture over a single file**
More files, more structure — but each piece is independently testable and the whole thing is easy to extend. Adding a new metric means adding one service file and one UI component. That felt like the right call.

---

## Known limitations

- CPU usage is approximate by nature (sampling-based, not truly real-time)
- Full-screen refresh can flicker slightly on some terminals
- No historical data — this is a point-in-time view only
- Process control is limited to killing; no suspend, prioritize, etc.
- Input handling is basic — rapid typing during refresh can behave unexpectedly

---

## Future Improvements

- [ ] Sort processes by memory too, not just CPU
- [ ] Alert system — notify when CPU or memory crosses a threshold
- [ ] Config file to set refresh rate, process limit, etc.
- [ ] Historical sparklines — even just the last 10 readings
- [ ] Diff-based rendering to eliminate flicker
- [ ] Process search and filtering

---

## Learnings

This project strengthened my understanding of OS-level metrics, real-time data handling, and layered system design. I actually understands how an OS exposes system metrics, why CPU measurement requires sampling, what "available memory" really means, and how to structure a real-time CLI app without turning it into a mess.

The architecture decisions here weren't just about clean code — they were about understanding what each layer's responsibility actually is, and enforcing that boundary.