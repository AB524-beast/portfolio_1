import { VoiceWaveformHero } from "@/components/VoiceWaveformHero";
import { getAllProjects } from "@/lib/mdx";

export default function HomePage() {
  const projects = getAllProjects();

  return (
    <VoiceWaveformHero projects={projects} />
  );
}
