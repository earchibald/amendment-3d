# Amendment 3D

Amendment 3D is a first-person 3D world that changes. You are an adventurer in a room. The room has an entrance that you came through. When you go out through it, the run ends. No player wins, and no player loses.

After each run, you can propose one addition or one change to the world. You can ask Claude, Antigravity or Hermes for ideas. The change then goes into a queue, and Claude Code builds it.

The project is a sibling of [Amendment](https://github.com/earchibald/amendment) and follows its design.

## Start

Node 22.13 or later is necessary. There are no dependencies to install.

```bash
npm start
```

Open `http://localhost:8800`. The first account has the user name of your operating system account, and the same text as its password. The first sign-in forces a new password. To use another name, set `A3D_ADMIN` before the first start.

## Controls

| Control | Action |
|---|---|
| W, A, S, D | Go forward, left, back and right |
| Mouse | Click the view, then move the mouse to look around. Esc gives the pointer back. |
| Arrow keys | Turn left and right, go forward and back |
| Shift | Run |
| E | Use (no object has a use in world 1) |

## What the service does

- **Play**: the world. When a run ends, the result panel shows the change procedure.
- **World**: what the world holds now, its defaults and controls, the change queue, the changes that are in the world, and the evolution record.
- **Settings**: password, preferences, advisors, users, API keys, worlds, backups, activity log.
- **Chat**: a conversation with the Claude Code command line on this computer. Only an administrator sees it.

## The change procedure

1. A run ends. The server opens one draft for that run.
2. You write the change, or you ask the advisors. Each advisor gives one suggestion. You can use a suggestion, edit it first, or ignore it.
3. The change goes into the queue.
4. Claude Code builds one change at a time. It copies the newest world to `worlds/<n+1>/` and changes the copy.
5. The server checks the new world in a child process: a bot must leave through the entrance, and 200 random walks must cause no fault. Only then does the world become active.
6. If the check fails, the old world stays active. The World tab shows the fault, and an administrator can try again.

By default, Claude Code starts when an administrator puts a change in the queue. Settings, section Advisors, has the switch. The change of a user who is not an administrator waits for an administrator.

## Agents

| Agent | Role | State |
|---|---|---|
| Claude Code (`claude`) | advisor, implementor, chat | Tested as an advisor on 2026-12-19 |
| Antigravity (`agy`) | advisor | Tested on 2026-12-19 |
| Hermes (`hermes`) | advisor | Tested on 2026-12-19 |

Settings, section Advisors, has a connection test for each advisor.

Only Claude Code changes code. An advisor gets one prompt and gives one answer, in an empty directory outside this repository. The server validates each answer.

To change a command line or add an advisor, write `data/config.json`:

```json
{ "agents": { "hermes": { "label": "Hermes", "cmd": "hermes", "args": ["-z"], "prompt": "arg", "output": "text", "roles": ["advisor"] } } }
```

## Security

- Passwords: scrypt hash, 12 characters minimum, double entry, forced change of the first password.
- Sessions: HttpOnly and SameSite=Strict cookie, CSRF token on each change, limit on sign-in attempts, 7 days idle limit.
- Network: the service listens on `127.0.0.1` only. It refuses unknown `Host` names.
- Claude Code: it runs with a list of permitted tools and no permission bypass. A chat message is read-only unless you select the file-change option.
- Each sign-in, password change, option change, change of the world and job is in the activity log.

Caution: the service uses plain HTTP. To use it from another device, use a private network such as Tailscale, or put an HTTPS proxy in front of the service. Then set these variables:

| Variable | Use |
|---|---|
| `A3D_HOST` | Address to listen on. `0.0.0.0` opens the service to the network. |
| `A3D_PORT` | Port. Default 8800. |
| `A3D_ALLOWED_HOSTS` | More host names that the browser uses, separated by commas. |
| `A3D_SECURE_COOKIE` | `1` behind HTTPS. |
| `A3D_DATA` | Data folder. Default `data/`. |
| `A3D_ADMIN` | Name of the first account. Used at the first start only. |

The file `.env` in the folder of the game can hold `A3D_HOST`, `A3D_PORT`, `A3D_ALLOWED_HOSTS` and `A3D_SECURE_COOKIE`. The server reads these four names from it and no other name. Git ignores the file. A variable of the shell wins over the file.

With `A3D_HOST=0.0.0.0`, each device in the local network can open the game: the server prints its addresses at the start, for example `http://192.168.1.20:8800`. The server accepts its own addresses and the name `<computer>.local`. For each other host name, set `A3D_ALLOWED_HOSTS`. The firewall of the computer must permit incoming connections for `node`.

## The autonomous improvement

The game can improve itself with no person in the loop. An administrator starts the loop in the World tab, panel "Autonomous improvement". In each cycle, each advisor gives one idea, the advisors rank the ideas with no names on them, and Claude Code builds the idea with the best rank. The panel shows each step and keeps the record. The button "Give feedback" sends a note to the next steps. `node tools/loop.js` does the same from a terminal.

## Data

The folder `data/` holds the SQLite database `world.db`, the backups and the optional `config.json`. It is not in git. The server applies numbered migrations from `server/migrations/` at each start, and it copies the database before a migration.

## Development

```bash
npm test
node tools/check.js 1
```

`CLAUDE.md` describes the layout, the contracts of a world, and the steps to implement a change. three.js r170 is in `public/vendor/` with its MIT licence.
