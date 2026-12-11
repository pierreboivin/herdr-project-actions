import { View, svg } from "gpui-kit";
import { h_flex } from "gpui-base";
import { exec, theme, focused, spaces, notify, window } from "herdr";

/**
 * @typedef {"github" | "gitlab" | "other"} Host
 * @typedef {{ url: string, host: Host }} Repo
 * @typedef {{ root: string, repo: Repo | null }} Project
 * @typedef {{ id: string, icon: string, label: string, tooltip: string, run: () => void }} Button
 */

const ICONS = "mods/project-actions";

const HOSTS = {
  github: { label: "GitHub", icon: `${ICONS}/github.svg` },
  gitlab: { label: "GitLab", icon: `${ICONS}/gitlab.svg` },
  other: { label: "Git", icon: `${ICONS}/git.svg` },
};

/**
 * The buttons, left to right. Each returns null when it doesn't apply to the project.
 * @type {((project: Project) => Button | null)[]}
 */
const ACTIONS = [
  ({ repo }) => repo && {
    id: "git",
    icon: HOSTS[repo.host].icon,
    label: HOSTS[repo.host].label,
    tooltip: `Ouvrir ${repo.url.replace(/^https:\/\//, "")}`,
    run: () => exec(window()?.platform === "macos" ? "open" : "xdg-open", [repo.url]),
  },
  ({ root }) => ({
    id: "vscode",
    icon: `${ICONS}/vscode.svg`,
    label: "VSCode",
    tooltip: `Ouvrir ${root} dans VSCode`,
    run: () => openInCode(root),
  }),
];

/** git@host:a/b.git, ssh://git@host:22/a/b.git, https://host/a/b.git → { url, host } */
function parseRemote(remote) {
  const match = remote.match(/^(?:[a-z+]+:\/\/)?(?:[^@/]+@)?([^/:]+)(?::\d+)?[:/](.+?)(?:\.git)?\/?$/);
  if (!match) return null;
  const [, domain, path] = match;
  const host = domain.includes("github") ? "github" : domain.includes("gitlab") ? "gitlab" : "other";
  return { url: `https://${domain}/${path}`, host };
}

async function git(cwd, args) {
  const out = await exec("git", args, { cwd, timeout: 3000 }).catch(() => null);
  return out?.code === 0 ? out.stdout.trim() : null;
}

/** The repository's root (the folder itself outside a repository) and its origin. */
async function loadProject(cwd) {
  const [top, remote] = await Promise.all([git(cwd, ["rev-parse", "--show-toplevel"]), git(cwd, ["remote", "get-url", "origin"])]);
  return { root: top ?? cwd, repo: remote && parseRemote(remote) };
}

async function openInCode(folder) {
  const out = await exec("code", [folder]).catch(e => ({ code: 1, stderr: String(e) }));
  if (out.code !== 0) notify({ title: "Impossible d'ouvrir VSCode", body: out.stderr || folder, level: "error" });
}

function isRemoteSpace() {
  return Boolean(spaces().find(s => s.active)?.machine);
}

export default class ProjectActions extends View {
  init(_props, cx) {
    this.cwd = null;
    /** @type {Project | null} */
    this.project = null;
    this.refresh(cx);
    cx.timer.every(1500, cx => this.refresh(cx));
  }

  async refresh(cx) {
    const cwd = isRemoteSpace() ? null : focused()?.cwd ?? null;
    if (cwd === this.cwd) return;
    this.cwd = cwd;
    this.project = cwd ? await loadProject(cwd) : null;
    cx.notify();
  }

  render() {
    const t = theme();
    const buttons = this.project ? ACTIONS.map(action => action(this.project)).filter(Boolean) : [];
    return h_flex().id("project-actions").size_full().px(4).gap(2).items_center().justify_end()
      .bg(t.chrome).border_t(1).border_color(t.border).text_size(11.8)
      .children(buttons.map(b =>
        h_flex().id(`project-actions-${b.id}`).h(20).px(8).gap(6).items_center().rounded(4).cursor_pointer()
          .text_color(t.muted).hover(s => s.bg(t.hover).text_color(t.foreground))
          .tooltip(b.tooltip)
          .on_click(b.run)
          .children([svg(b.icon).size(13).flex_none(), b.label])));
  }
}
