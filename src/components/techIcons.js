import { FaAws, FaGitAlt, FaMicrosoft } from "react-icons/fa";
import {
  SiAnsible, SiDocker, SiElasticsearch, SiGithubactions, SiGitlab, SiGnubash,
  SiGooglecloud, SiGrafana, SiHelm, SiJenkins, SiKubernetes, SiLinux,
  SiPrometheus, SiPython, SiTerraform, SiUbuntu,
} from "react-icons/si";

// Single source of truth for tool logos + brand colours (used by Skills, Hero and Journey).
export const brandIcons = {
  AWS: { icon: FaAws, color: "#FF9900" },
  Azure: { icon: FaMicrosoft, color: "#0078D4" },
  "Google Cloud": { icon: SiGooglecloud, color: "#4285F4" },
  Terraform: { icon: SiTerraform, color: "#844FBA" },
  Ansible: { icon: SiAnsible, color: "#EE0000" },
  Docker: { icon: SiDocker, color: "#2496ED" },
  Kubernetes: { icon: SiKubernetes, color: "#326CE5" },
  Helm: { icon: SiHelm, color: "#4F6BFF" },
  "GitHub Actions": { icon: SiGithubactions, color: "#2088FF" },
  Jenkins: { icon: SiJenkins, color: "#D24939" },
  "GitLab CI": { icon: SiGitlab, color: "#FC6D26" },
  Prometheus: { icon: SiPrometheus, color: "#E6522C" },
  Grafana: { icon: SiGrafana, color: "#F46800" },
  "ELK Stack": { icon: SiElasticsearch, color: "#FEC514" },
  Linux: { icon: SiLinux, color: "#FCC624" },
  Ubuntu: { icon: SiUbuntu, color: "#E95420" },
  Bash: { icon: SiGnubash, color: "#4EAA25" },
  Python: { icon: SiPython, color: "#3776AB" },
  Git: { icon: FaGitAlt, color: "#F05032" },
};

export function TechIcon({ name, className = "" }) {
  const brand = brandIcons[name];
  if (!brand) return <span aria-hidden="true" className={`inline-block h-1.5 w-1.5 rounded-full bg-slate-500 ${className}`} />;
  const Icon = brand.icon;
  return <Icon aria-hidden="true" className={className} style={{ color: brand.color }} />;
}
