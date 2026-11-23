const STEPS = [
  { title: "Join the program", detail: "in less than 60 seconds." },
  { title: "Create content", detail: "and share your ambassador link." },
  { title: "Get paid 10% commission", detail: "Paid bi-weekly." },
];

export default function StepsRow() {
  return (
    <div className="grid gap-6 sm:grid-cols-3 sm:gap-4">
      {STEPS.map((step, index) => (
        <div key={step.title} className="flex items-start gap-3">
          <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[#111111] text-[11px] font-bold text-white">
            {index + 1}
          </span>
          <p className="text-[13px] leading-relaxed text-[#4a4a4a]">
            <span className="font-semibold text-[#1a1a1a]">{step.title}</span> — {step.detail}
          </p>
        </div>
      ))}
    </div>
  );
}