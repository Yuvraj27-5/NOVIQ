import WorkspaceApp from "@/components/WorkspaceApp";

export const metadata = {
  title: "Activity — NOVIQ",
  description: "Review NOVIQ assistant activity and tool runs.",
};

export default function ActivityPage() {
  return <WorkspaceApp view="activity" currentPath="/activity" />;
}
