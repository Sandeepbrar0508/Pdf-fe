import AddWatermark from '@/components/AddWatermark';
import HowToAddWatermark from './_components/HowToAddWatermark';
import WatermarkBenefits from './_components/WatermarkBenefits';
import WatermarkFeatures from './_components/WatermarkFeatures';

export default function AddWatermarkPage() {
  return (
    <>
      {/* Main watermark addition component */}
      <AddWatermark />
      
      {/* Spacing to prevent overlap */}
      {/* <div className="h-60"></div> */}
      
      {/* How to add watermark section */}
      <HowToAddWatermark />

      {/* Watermark addition benefits */}
      <WatermarkBenefits />

      {/* Key features section */}
      <WatermarkFeatures />
    </>
  );
}