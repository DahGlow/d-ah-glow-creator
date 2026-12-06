import { Link } from "@tanstack/react-router";
import { ArrowLeft } from "lucide-react";

export default function LegalDocument({ doc }) {
  return (
    <div className="min-h-screen bg-white text-neutral-900">
      <header className="border-b border-neutral-200">
        <div className="mx-auto flex max-w-[840px] items-center justify-between gap-4 px-5 py-4 sm:px-8">
          <Link to="/" className="text-[12px] font-semibold uppercase tracking-[0.24em] text-neutral-900">
            D&apos;Ah Glow
          </Link>
          <Link
            to="/"
            className="flex items-center gap-1.5 text-[12px] text-neutral-500 transition hover:text-neutral-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back to portal
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-[760px] px-5 pb-20 pt-10 sm:px-8">
        <p className="text-[10px] font-semibold uppercase tracking-[0.22em] text-neutral-400">
          Legal &amp; Policies
        </p>
        <h1 className="mt-3 text-[30px] font-semibold leading-tight tracking-[-0.01em] sm:text-[36px]">
          {doc.title}
        </h1>
        <p className="mt-2 text-[12px] text-neutral-500">Effective date: {doc.effective}</p>

        {doc.summary ? (
          <p className="mt-5 border-l-2 border-neutral-200 pl-4 text-[14px] leading-relaxed text-neutral-600">
            {doc.summary}
          </p>
        ) : null}

        <div className="mt-9 space-y-8">
          {doc.sections.map((section, index) => (
            <section key={section.heading}>
              <h2 className="text-[15px] font-semibold text-neutral-900">
                {index + 1}. {section.heading}
              </h2>
              {section.paragraphs?.map((paragraph) => (
                <p key={paragraph} className="mt-2.5 text-[13.5px] leading-[1.75] text-neutral-600">
                  {paragraph}
                </p>
              ))}
              {section.bullets?.length ? (
                <ul className="mt-3 list-disc space-y-1.5 pl-5 text-[13.5px] leading-[1.7] text-neutral-600">
                  {section.bullets.map((item) => (
                    <li key={item}>{item}</li>
                  ))}
                </ul>
              ) : null}
            </section>
          ))}
        </div>

        <p className="mt-12 border-t border-neutral-200 pt-6 text-[12px] leading-relaxed text-neutral-500">
          Questions about this policy? Contact D&apos;Ah Glow through the Support page in the Creator
          portal.
        </p>
      </main>
    </div>
  );
}