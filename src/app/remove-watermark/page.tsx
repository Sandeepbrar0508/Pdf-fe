import RemoveWatermark from '@/components/RemoveWatermark';
import HowToRemoveWatermark from './_components/HowToRemoveWatermark';
import WatermarkBenefits from './_components/WatermarkBenefits';
import WatermarkFeatures from './_components/WatermarkFeatures';

export default function RemoveWatermarkPage() {
  return (
    <>
      {/* Main watermark removal component */}
      <RemoveWatermark />
      {/* <div className="h-60"></div> */}

      {/* How to remove watermark section */}
      <HowToRemoveWatermark />

      {/* Watermark removal benefits */}
      <WatermarkBenefits />

      {/* Key features section */}
      <WatermarkFeatures />
    </>
  );
}