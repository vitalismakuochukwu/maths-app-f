import React from 'react';
import HeroSection from './HeroSection';
import TrustSection from './TrustSection';
import CurriculumSection from './CurriculumSection';
import DemoSection from './DemoSection';
import DashboardSection from './DashboardSection';
import FooterSection from './FooterSection';

const LandingPage = () => {
  return (
    <div className="font-sans text-gray-800">
      <HeroSection />
      <TrustSection />
      <CurriculumSection />
      <DemoSection />
      <DashboardSection />
      <FooterSection />
    </div>
  );
};

export default LandingPage;