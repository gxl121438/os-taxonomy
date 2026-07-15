import Hero from "@/components/Hero";
import SubjectDistribution from "@/components/SubjectDistribution";
import GraphExplorer from "@/components/GraphExplorer";
import TopicDetailPanel from "@/components/TopicDetailPanel";
import ClusterBrowser from "@/components/ClusterBrowser";
import Footer from "@/components/Footer";

export default function Home() {
  return (
    <div className="starfield relative min-h-screen">
      <div className="relative z-10">
        <Hero />
        <SubjectDistribution />
        <GraphExplorer />
        <TopicDetailPanel />
        <ClusterBrowser />
        <Footer />
      </div>
    </div>
  );
}
