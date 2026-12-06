export type CourseTrackCategory = "game" | "systems" | "ui";

export interface CourseTrack {
  code: string;
  slug: string;
  category: CourseTrackCategory;
  level: string;
  status: "coming-soon";
  tags: string[];
  en: {
    title: string;
    desc: string;
    cta: string;
    note?: string;
  };
  vi: {
    title: string;
    desc: string;
    cta: string;
    note?: string;
  };
}

export const COURSE_CATALOG: CourseTrack[] = [
  {
    code: "01",
    slug: "unreal-mcp-game",
    category: "game",
    level: "UNREAL 5.8 · MCP",
    status: "coming-soon",
    tags: ["UNREAL 5.8", "MCP", "BLUEPRINT"],
    en: {
      title: "Build a Game with Unreal MCP",
      desc: "Beginner track from your first Unreal Engine project to a playable Windows puzzle game, guided by an AI agent workflow.",
      cta: "Preview Track",
      note: "Independent educational track, not affiliated with or endorsed by Epic Games.",
    },
    vi: {
      title: "Học làm game cùng Unreal MCP",
      desc: "Lộ trình cho người mới: từ project Unreal Engine đầu tiên đến game puzzle Windows hoàn chỉnh, có AI agent hỗ trợ.",
      cta: "Xem lộ trình",
      note: "Chương trình giáo dục độc lập, không liên kết hay được Epic Games chứng thực.",
    },
  },
  {
    code: "02",
    slug: "ai-agent-skills-mcp",
    category: "systems",
    level: "AGENTS · MCP",
    status: "coming-soon",
    tags: ["SKILL.MD", "MCP", "VERIFICATION"],
    en: {
      title: "AI Agent Skills & MCP",
      desc: "Author portable SKILL.md playbooks, verification gates, and deterministic multi-agent flows.",
      cta: "Preview Track",
    },
    vi: {
      title: "AI Agent Skills & MCP",
      desc: "Thiết kế SKILL.md chuẩn xác, cổng kiểm chứng chất lượng và luồng multi-agent ổn định.",
      cta: "Xem lộ trình",
    },
  },
  {
    code: "03",
    slug: "spatial-web-threejs-glsl",
    category: "ui",
    level: "SPATIAL · GLSL",
    status: "coming-soon",
    tags: ["THREE.JS", "GLSL", "WEBGL2"],
    en: {
      title: "Spatial Web & Three.js GLSL",
      desc: "Custom vertex/fragment ocean shaders, ordered dithering, and GPU-composited motion.",
      cta: "Preview Track",
    },
    vi: {
      title: "Spatial Web & Three.js GLSL",
      desc: "Lập trình vertex/fragment shader đại dương, ordered dithering và chuyển động GPU.",
      cta: "Xem lộ trình",
    },
  },
  {
    code: "04",
    slug: "devops-go-systems",
    category: "systems",
    level: "DEVOPS · GO",
    status: "coming-soon",
    tags: ["GO", "POSTGRESQL", "ROOTLESS K8S"],
    en: {
      title: "Production Go & Rootless Systems",
      desc: "Hands-on labs covering Go + PostgreSQL backends, observability, and hardened rootless container deployments.",
      cta: "Preview Track",
    },
    vi: {
      title: "Hệ thống Go & Rootless DevOps",
      desc: "Bài lab thực chiến về Go + PostgreSQL backend, observability và triển khai container rootless an toàn.",
      cta: "Xem lộ trình",
    },
  },
];
