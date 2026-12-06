import { Switch } from "@/components/ui/switch";
import { useAppearance } from "@/lib/appearance";

export default function AppearanceToggle() {
  const { reduceMotion, setReduceMotion } = useAppearance();

  return (
    <div className="flex items-start justify-between gap-4 px-4 py-4">
      <div className="min-w-0">
        <p className="text-[13px] font-medium text-neutral-900">Reduce motion &amp; plain background</p>
        <p className="mt-1 text-[11.5px] leading-relaxed text-neutral-500">
          Turns off every animation and replaces the background video with a plain white background.
        </p>
      </div>
      <Switch
        checked={reduceMotion}
        onCheckedChange={setReduceMotion}
        aria-label="Reduce motion and use a plain background"
        className="mt-0.5 data-[state=checked]:bg-neutral-900 data-[state=unchecked]:bg-neutral-200"
      />
    </div>
  );
}