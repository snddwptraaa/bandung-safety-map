import { ScheduleView } from "@/components/schedule-view";
import { loadBandungData } from "@/lib/data";

export default async function JadwalPage() {
  const { analytics } = await loadBandungData();

  return (
    <ScheduleView
      districts={analytics.districts}
      datasetYear={analytics.datasetYear}
      totalIncidents={analytics.totalIncidents}
    />
  );
}
