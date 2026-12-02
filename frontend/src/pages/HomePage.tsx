import LandingHeroSection from "../components/landing/LandingHeroSection";
import LandingCapabilitiesSection from "../components/landing/LandingCapabilitiesSection";
import LandingWorkflowSection from "../components/landing/LandingWorkflowSection";
import LandingXaiComparisonSection from "../components/landing/LandingXaiComparisonSection";
import LandingTrustCtaSection from "../components/landing/LandingTrustCtaSection";
import LandingFooterSection from "../components/landing/LandingFooterSection";

export default function HomePage() {
  return (
    <div className="flex flex-col">
      <LandingHeroSection />
      <LandingCapabilitiesSection />
      <LandingWorkflowSection />
      <LandingXaiComparisonSection />
      <LandingTrustCtaSection />
      <LandingFooterSection />
    </div>
  );
}
