import WorkspaceApp from "@/components/WorkspaceApp";

export const metadata = {
  title: "Insights — NOVIQ",
  description: "Inspect NOVIQ runtime and assistant metrics.",
};

export default function MetricsPage() {
  return <WorkspaceApp view="metrics" currentPath="/metrics" />;
}
