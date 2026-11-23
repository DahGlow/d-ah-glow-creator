import { Image } from "@/components/ui/image";

const SHOTS = [
  "https://media.base44.com/images/public/6b039f3a0f99a4d018d05036/e45954d94_generated_image.png",
  "https://media.base44.com/images/public/6b039f3a0f99a4d018d05036/98e22dbdf_generated_image.png",
  "https://media.base44.com/images/public/6b039f3a0f99a4d018d05036/729435919_generated_image.png",
  "https://media.base44.com/images/public/6b039f3a0f99a4d018d05036/2d56e00ad_generated_image.png",
  "https://media.base44.com/images/public/6b039f3a0f99a4d018d05036/e8e12143f_generated_image.png",
  "https://media.base44.com/images/public/6b039f3a0f99a4d018d05036/0fb4c89ab_generated_image.png",
];

export default function HeroStrip() {
  return (
    <div className="grid grid-cols-3 gap-[3px] sm:grid-cols-6 sm:gap-[4px]">
      {SHOTS.map((src, index) => (
        <div key={src} className="relative aspect-[3/4] overflow-hidden bg-[#f1f1f1]">
          <Image
            src={src}
            alt={`D'Ah Glow creator look ${index + 1}`}
            className="h-full w-full object-cover"
            fittingType="fill"
            priority={index < 3}
          />
        </div>
      ))}
    </div>
  );
}