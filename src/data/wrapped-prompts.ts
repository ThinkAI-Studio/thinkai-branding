export interface WrappedAgentMeta {
  id: string;
  name: string;
  sourcePath: string;
  format: string;
  metrics: string;
}

export const WRAPPED_SUPPORTED_AGENTS: WrappedAgentMeta[] = [
  {
    id: "agy",
    name: "Antigravity (agy)",
    sourcePath: "~/.gemini/antigravity-cli/brain/*/transcript.jsonl",
    format: "JSONL",
    metrics: "Tokens · Cache Hit · Tool Calls",
  },
  {
    id: "claude",
    name: "Claude Code",
    sourcePath: "~/.claude/projects/**/*.jsonl",
    format: "JSONL (Deduped)",
    metrics: "Tokens · Cache Read/Create · Tools",
  },
  {
    id: "codex",
    name: "OpenAI Codex CLI",
    sourcePath: "~/.codex/sessions/**/*.jsonl",
    format: "JSONL Deltas",
    metrics: "Delta Tokens · Reasoning · Exec",
  },
  {
    id: "opencode",
    name: "OpenCode",
    sourcePath: "~/.local/share/opencode/opencode.db",
    format: "SQLite (Read-Only)",
    metrics: "Sessions · Cache · Reasoning · Tools",
  },
  {
    id: "gemini",
    name: "Gemini CLI",
    sourcePath: "~/.gemini/tmp/*/chats/*.{json,jsonl}",
    format: "JSON / JSONL",
    metrics: "Prompt · Cached · Thoughts · Tools",
  },
  {
    id: "cline",
    name: "Cline & Roo Code",
    sourcePath: "~/.cline/data/sessions/*/*.messages.json",
    format: "JSON Tasks",
    metrics: "Assistant Usage · Tool Blocks",
  },
  {
    id: "cursor",
    name: "Cursor Agent",
    sourcePath: "~/.cursor/projects/*/agent-transcripts/*.jsonl",
    format: "JSONL",
    metrics: "Usage · Tool Invocations",
  },
  {
    id: "aider",
    name: "Aider",
    sourcePath: "~/.aider.chat.history.md",
    format: "Markdown",
    metrics: "Session Timestamps · Streaks",
  },
];

export const WRAPPED_DEMO_DATA = {
  periodLabel: "2026",
  totalSessions: 148,
  totalTurns: 18420,
  activeDays: 64,
  longestStreak: 24,
  currentStreak: 5,
  gitCommits: 194,
  totalTokensLabel: "584.20M",
  inputTokensLabel: "44.80M",
  cacheReadLabel: "535.90M",
  outputTokensLabel: "3.50M",
  cacheHitRatioPct: 92.3,
  estimatedCacheSavingsUsd: 723.46,
  chronotype: "Midnight Ops",
  peakHour: 20,
  peakDay: { date: "2026-12-02", tokens: "118.40M", turns: 540 },
  archetype: "Cache Whisperer",
  topTools: [
    { name: "read_file", count: 6420 },
    { name: "run_command", count: 4980 },
    { name: "edit_file", count: 1940 },
    { name: "write_file", count: 1210 },
  ],
  agentMix: [
    { name: "Antigravity (agy)", sharePct: 86, tokens: "502.4M" },
    { name: "OpenCode", sharePct: 9, tokens: "52.5M" },
    { name: "Claude Code + Codex", sharePct: 5, tokens: "29.3M" },
  ],
} as const;

export function getWrappedRunOncePrompt(lang: "en" | "vi"): string {
  if (lang === "vi") {
    return `Tôi muốn xem bản tổng kết năm 2026 ("Spotify Wrapped" cho AI coding agents) bằng tool mã nguồn mở tai-wrapped (ThinkAI-Studio/tai-wrapped, MIT).

Hãy thực hiện đúng các bước sau:
1. KHÔNG đọc thủ công từng file hội thoại thô hay .env để tránh lộ dữ liệu riêng tư lên context.
2. Chạy lệnh cục bộ bên dưới (KHÔNG dùng "npx github:..." vì sandbox thường chặn subprocess git gây lỗi mã 128). Nếu đã cài sẵn ở ~/.local/share/tai-wrapped, chạy trực tiếp hoàn toàn offline; nếu chưa cài và sandbox chặn mạng ở lần đầu, xin quyền mạng 1 lần để chạy install.sh hoặc báo tôi chạy 1 dòng curl trong terminal:
   if [ -f "$HOME/.local/share/tai-wrapped/bin/tai-wrapped.mjs" ]; then
     node "$HOME/.local/share/tai-wrapped/bin/tai-wrapped.mjs" --year 2026 --theme cobalt --html ./tai-wrapped-2026.html --json
   else
     curl -fsSL https://raw.githubusercontent.com/ThinkAI-Studio/tai-wrapped/main/install.sh | sh && node "$HOME/.local/share/tai-wrapped/bin/tai-wrapped.mjs" --year 2026 --theme cobalt --html ./tai-wrapped-2026.html --json
   fi
3. Cài đặt luôn MCP stdio server "tai-wrapped" vào cấu hình agent CLI hiện tại để lần sau chỉ cần gọi MCP tool trực tiếp (get_wrapped_summary / export_wrapped_story) mà không cần chạy tay nữa (giữ nguyên toàn bộ MCP servers & settings đang có, thay <ABSOLUTE_HOME> bằng đường dẫn thật của $HOME):
   - command: "node"
   - args: ["<ABSOLUTE_HOME>/.local/share/tai-wrapped/bin/tai-wrapped.mjs", "mcp"]
   - Ghi vào đúng file cấu hình của agent đang chạy: Claude Code '~/.claude.json' (hoặc '.mcp.json' trong project), Codex '~/.codex/config.toml' với block '[mcp_servers.tai-wrapped]', OpenCode '~/.config/opencode/opencode.json' với key 'mcp.tai-wrapped', Cursor '~/.cursor/mcp.json', Gemini CLI '~/.gemini/settings.json', Cline/Roo 'cline_mcp_settings.json' / 'mcp_settings.json'. Nếu không chắc, hỏi tôi một lần rồi ghi.
   - Nếu agent có thư mục skills, copy thêm $HOME/.local/share/tai-wrapped/skills/tai-wrapped/SKILL.md vào đó (tùy chọn).
4. Từ JSON kết quả đã tổng hợp, hãy trình bày ngắn gọn cho tôi như Spotify Wrapped:
   - Các Agent CLI đã phát hiện (AGY, Claude Code, Codex, OpenCode, Gemini CLI, Cline, Cursor, Aider) & tỷ trọng
   - Tổng sessions, model turns, số ngày active, chuỗi dài nhất (streak) & số git commits
   - Tổng tokens, Prompt Cache Hit Rate (%) và chi phí ước tính đã tiết kiệm nhờ cache
   - Nhịp độ code (Chronotype, giờ cao điểm) & Top autonomous tools hay dùng nhất
   - Danh hiệu (Archetype) của năm 2026 & cặp Nhân viên AI xuất sắc nhất + Tên User
5. Nhắc tôi đường dẫn mở file ./tai-wrapped-2026.html bằng trình duyệt (thiết kế Tân Thổ Mộc có cả chế độ Màn hình Desktop & Di động, 4 preset màu Cobalt/Paper/Obsidian/Emerald, kèm 2 thẻ nhân viên ở cuối và nút tải Poster PNG 1200x630) + xác nhận MCP "tai-wrapped" đã đăng ký thành công.`;
  }

  return `I want a 2026 "Spotify Wrapped" engineering summary across my local AI coding agents using the MIT-licensed open-source tool tai-wrapped (ThinkAI-Studio/tai-wrapped).

Follow these exact steps:
1. Do NOT manually read raw session transcripts or .env files directly into model context.
2. Run the local-first command below (do NOT use "npx github:...", which fails with git exit 128 inside sandboxed agent shells). If already installed locally, it executes 100% offline; if missing and your sandbox blocks outbound curl, request network approval once or ask me to run install.sh in my terminal:
   if [ -f "$HOME/.local/share/tai-wrapped/bin/tai-wrapped.mjs" ]; then
     node "$HOME/.local/share/tai-wrapped/bin/tai-wrapped.mjs" --year 2026 --theme cobalt --html ./tai-wrapped-2026.html --json
   else
     curl -fsSL https://raw.githubusercontent.com/ThinkAI-Studio/tai-wrapped/main/install.sh | sh && node "$HOME/.local/share/tai-wrapped/bin/tai-wrapped.mjs" --year 2026 --theme cobalt --html ./tai-wrapped-2026.html --json
   fi
3. Also register the local "tai-wrapped" MCP stdio server in your current agent CLI config so future sessions can invoke get_wrapped_summary / export_wrapped_story directly (resolve <ABSOLUTE_HOME> to real $HOME and preserve all existing MCP servers & settings):
   - command: "node"
   - args: ["<ABSOLUTE_HOME>/.local/share/tai-wrapped/bin/tai-wrapped.mjs", "mcp"]
   - Write to the config file your agent actually reads: Claude Code '~/.claude.json' (or project '.mcp.json'), Codex '~/.codex/config.toml' under '[mcp_servers.tai-wrapped]', OpenCode '~/.config/opencode/opencode.json' under 'mcp.tai-wrapped', Cursor '~/.cursor/mcp.json', Gemini CLI '~/.gemini/settings.json', Cline/Roo 'cline_mcp_settings.json' / 'mcp_settings.json'. Ask me once if the target file is ambiguous.
   - Optionally copy $HOME/.local/share/tai-wrapped/skills/tai-wrapped/SKILL.md into your agent's skills directory.
4. Present my year-end highlights in chat like a crisp Spotify Wrapped recap:
   - Detected agent CLIs (Antigravity, Claude Code, Codex, OpenCode, Gemini CLI, Cline, Cursor, Aider) & share breakdown
   - Total sessions, turns, active days, longest streak, and repo commits
   - Total token volume, Prompt Cache hit rate (%), and estimated cache savings
   - Peak coding hour, chronotype, and top autonomous tool calls
   - My 2026 Builder Archetype & Best AI Employee + Founder duo
5. Show me the exact path to open ./tai-wrapped-2026.html in a browser (Neo-Rustic Story supporting both Desktop and Mobile views, 4 palettes defaulting to Cobalt Blue & White, ending with 2 interactive employee lanyard badges and 1200x630 PNG poster export) and confirm the "tai-wrapped" MCP entry was added.`;
}

export function getWrappedMcpInstallPrompt(lang: "en" | "vi"): string {
  if (lang === "vi") {
    return `Hãy cài đặt MCP server mã nguồn mở "tai-wrapped" (MIT, ThinkAI-Studio/tai-wrapped) vào cấu hình agent CLI hiện tại của bạn để tôi có thể hỏi xem báo cáo Wrapped bất cứ lúc nào (chạy local offline, không dùng npx github: để tránh lỗi 128):

1. Đảm bảo $HOME/.local/share/tai-wrapped/bin/tai-wrapped.mjs đã có trên máy (nếu chưa có, chạy install.sh via HTTPS; xin quyền mạng 1 lần nếu sandbox chặn):
   [ -f "$HOME/.local/share/tai-wrapped/bin/tai-wrapped.mjs" ] || curl -fsSL https://raw.githubusercontent.com/ThinkAI-Studio/tai-wrapped/main/install.sh | sh
2. Đăng ký MCP stdio server tên "tai-wrapped" trỏ thẳng tới file Node cục bộ (thay <ABSOLUTE_HOME> bằng đường dẫn thật của $HOME, giữ nguyên toàn bộ MCP server và settings hiện có của tôi):
   - command: "node"
   - args: ["<ABSOLUTE_HOME>/.local/share/tai-wrapped/bin/tai-wrapped.mjs", "mcp"]
3. Ghi vào đúng file cấu hình của agent đang chạy: Claude Code '~/.claude.json' (hoặc '.mcp.json' trong project), Codex '~/.codex/config.toml' với '[mcp_servers.tai-wrapped]', OpenCode '~/.config/opencode/opencode.json' với 'mcp.tai-wrapped', Cursor '~/.cursor/mcp.json', Gemini CLI '~/.gemini/settings.json', Cline/Roo 'cline_mcp_settings.json' / 'mcp_settings.json'. Nếu không chắc file nào, hỏi tôi một lần.
3b. Nếu agent hỗ trợ thư mục skills, copy thêm skill từ $HOME/.local/share/tai-wrapped/skills/tai-wrapped/SKILL.md vào thư mục skills (tùy chọn).
4. Kiểm tra lại file config vừa cập nhật và chạy thử tool get_wrapped_summary (hoặc cho tôi biết nếu cần mở phiên mới để tải MCP vừa đăng ký).`;
  }

  return `Configure the open-source "tai-wrapped" MCP server (MIT, ThinkAI-Studio/tai-wrapped) in your current agent configuration using the offline local entrypoint (avoiding "npx github:" git exit 128 errors):

1. Ensure $HOME/.local/share/tai-wrapped/bin/tai-wrapped.mjs is installed locally (if missing, run install.sh via HTTPS; request one-time network access if sandboxed):
   [ -f "$HOME/.local/share/tai-wrapped/bin/tai-wrapped.mjs" ] || curl -fsSL https://raw.githubusercontent.com/ThinkAI-Studio/tai-wrapped/main/install.sh | sh
2. Register an MCP stdio server named "tai-wrapped" pointing to the absolute local file path (resolve <ABSOLUTE_HOME> to real $HOME, preserving all existing MCP servers):
   - command: "node"
   - args: ["<ABSOLUTE_HOME>/.local/share/tai-wrapped/bin/tai-wrapped.mjs", "mcp"]
3. Optionally copy $HOME/.local/share/tai-wrapped/skills/tai-wrapped/SKILL.md into your skills directory.
4. Confirm the updated config file path and call get_wrapped_summary for year 2026 (or let me know if a session restart is required).`;
}
