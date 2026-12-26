import { HomeDashboard } from "@/components/home-dashboard";
import { loadBandungData } from "@/lib/data";

export default async function HomePage() {
  const { incidents, clusters, analytics } = await loadBandungData();

  return (
    <HomeDashboard
      incidents={incidents}
      clusters={clusters}
      analytics={analytics}
    />
  );
}
