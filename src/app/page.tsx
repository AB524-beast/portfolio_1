import { VoiceWaveformHero } from "@/components/VoiceWaveformHero";
import { SelectedWork } from "@/components/SelectedWork";
import { getAllProjects } from "@/lib/mdx";

export default function HomePage() {
  const projects = getAllProjects();

  return (
    <>
      <VoiceWaveformHero projectCount={projects.length} />
      <SelectedWork projects={projects} />
    </>
  );
}
