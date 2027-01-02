"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowLeft, ArrowRight, CheckCircle2, ListChecks, RotateCcw } from "lucide-react";
import { range } from "@/lib/storefront";
import { ModelName } from "@/components/ui/ModelName";

const questions = [
  {
    title: "How do you usually sleep?",
    options: [
      { value: "side", label: "On my side" },
      { value: "back", label: "On my back" },
      { value: "stomach", label: "On my stomach" },
      { value: "combination", label: "I change positions" },
    ],
  },
  {
    title: "What mattress feel do you like?",
    options: [
      { value: "soft", label: "Soft and cushioned" },
      { value: "contouring", label: "Body-hugging comfort" },
      { value: "balanced", label: "Balanced comfort and support" },
      { value: "responsive", label: "A responsive, springy feel" },
    ],
  },
  {
    title: "Do you have a material preference?",
    options: [
      { value: "foam", label: "Foam" },
      { value: "latex", label: "Natural latex" },
      { value: "pocket", label: "Pocket springs" },
      { value: "hybrid", label: "Pocket springs with natural latex" },
      { value: "unsure", label: "I'm not sure — help me choose" },
    ],
  },
  {
    title: "What size is your cot?",
    options: [
      { value: "Single", label: "Single" },
      { value: "Double", label: "Double" },
      { value: "Queen", label: "Queen" },
      { value: "King", label: "King" },
      { value: "Custom", label: "Custom size" },
    ],
  },
];

const models = [
  { slug: "mona-lite", image: "v1797848310/file_ula9uj.png", reason: "A cushioned foam surface and resilient foam base for everyday comfort." },
  { slug: "ecolatex-6", image: "v1797855006/file_glavlq.png", reason: "A natural latex comfort layer with a gently responsive, springy feel." },
  { slug: "memory-dump-6", image: "v1797860149/file_uooeav.png", reason: "Memory foam that gently contours to your body for a cushioned feel." },
  { slug: "luxoria", image: "v1797855772/file_x87spb.png", reason: "Individually pocketed springs paired with a cushioned foam comfort layer." },
  { slug: "luxoria-latex", image: "v1797855805/file_o4ythz.png", reason: "Individually pocketed springs and a responsive natural latex comfort layer." },
].map((item, index) => ({
  ...range[index],
  ...item,
  image: "https://res.cloudinary.com/m1dy2af4/image/upload/" + item.image,
}));

function matchModel(answers: string[]) {
  const [position, feel, material] = answers;
  if (material === "hybrid") return models[4];
  if (material === "pocket") return models[3];
  if (material === "latex") return models[1];
  if (material === "foam") return feel === "contouring" ? models[2] : models[0];
  if (feel === "contouring" || (position === "side" && feel === "balanced")) return models[2];
  if (feel === "responsive") return models[1];
  if (position === "combination" && feel === "balanced") return models[3];
  return models[0];
}

export default function QuizPage() {
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<string[]>([]);
  const finished = step === questions.length;
  const current = questions[step];
  const result = finished ? matchModel(answers) : null;

  function choose(value: string) {
    const next = answers.slice(0, step);
    next.push(value);
    setAnswers(next);
    setStep(step + 1);
  }

  function restart() {
    setAnswers([]);
    setStep(0);
  }

  return (
    <div className="min-h-[82vh] bg-[#f6f8f4] px-3 sm:px-6 pt-[84px] sm:pt-28 pb-10 text-[#123449]">
      <div className="mx-auto max-w-3xl">
        <Link href="/" className="inline-flex items-center gap-1.5 text-sm font-semibold mb-4 text-[#006eaf] hover:underline">
          <ArrowLeft size={16} aria-hidden="true" /> Back to home
        </Link>
        <div className="mb-5 sm:mb-7">
          <div className="flex items-center gap-2 text-[#52851a] text-sm font-bold mb-1.5">
            <ListChecks size={19} aria-hidden="true" /> Mattress finder
          </div>
          <h1 className="font-heading text-2xl sm:text-4xl font-extrabold tracking-tight">Find your mattress</h1>
          <p className="mt-2 text-sm sm:text-base text-[#49606a]">Answer four quick questions to find a comfort match from our five mattress models.</p>
        </div>

        {!finished && current ? (
          <section className="rounded-xl sm:rounded-2xl border border-[#dbe5d8] shadow-sm bg-white p-4 sm:p-8" aria-labelledby="quiz-question">
            <div className="flex items-center justify-between gap-3 mb-2.5">
              <p className="font-semibold text-sm text-[#526672]">Question {step + 1} of {questions.length}</p>
              <p className="text-sm font-bold text-[#52851a]">{Math.round((step + 1) / questions.length * 100)}%</p>
            </div>
            <div className="flex gap-1.5 mb-5" aria-hidden="true">
              {questions.map((_, i) => <div key={i} className={"h-1.5 flex-1 rounded-full " + (i <= step ? "bg-[#52851a]" : "bg-[#dbe5d8]")} />)}
            </div>
            <h2 id="quiz-question" className="text-xl sm:text-2xl font-heading font-bold tracking-tight mb-4 sm:mb-5" aria-live="polite">{current.title}</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3">
              {current.options.map((option) => (
                <button key={option.value} type="button" onClick={() => choose(option.value)}
                  className="group flex items-center justify-between gap-3 min-h-[54px] w-full text-left rounded-lg border border-[#d5e3e6] px-3.5 sm:px-4 py-3 text-sm sm:text-base font-semibold bg-white hover:bg-[#eef6fa] hover:border-[#006eaf] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#006eaf]">
                  {option.label}
                  <ArrowRight size={17} className="shrink-0 text-[#006eaf]" aria-hidden="true" />
                </button>
              ))}
            </div>
            {step > 0 && (
              <button type="button" onClick={() => setStep(step - 1)} className="mt-5 inline-flex items-center gap-2 text-sm font-semibold text-[#006eaf] hover:underline">
                <ArrowLeft size={16} aria-hidden="true" /> Previous question
              </button>
            )}
          </section>
        ) : result && (
          <section className="overflow-hidden rounded-xl sm:rounded-2xl bg-white border border-[#dbe5d8] shadow-sm" aria-label="Your mattress match">
            <div className="grid md:grid-cols-[.95fr_1.05fr]">
              <div className="relative aspect-[16/10] md:aspect-auto md:min-h-[340px] bg-[#f2f4ed]">
                <Image src={result.image} alt={result.title} fill className="object-cover" sizes="(min-width:768px) 380px, (min-width:640px) 90vw, 95vw" />
              </div>
              <div className="p-4 sm:p-7 flex flex-col items-start">
                <p className="flex items-center gap-1.5 text-[#52851a] font-extrabold text-sm"><CheckCircle2 size={20} aria-hidden="true" /> Your comfort match</p>
                <h2 className="mt-2 font-heading font-extrabold text-2xl sm:text-3xl tracking-tight"><ModelName name={result.title} /></h2>
                <p className="mt-2.5 text-sm sm:text-base leading-relaxed text-[#49606a]">{result.reason}</p>
                <p className="mt-4 text-sm sm:text-base bg-[#edf5e8] text-[#315b24] rounded-lg p-3 font-semibold">Preferred size: {answers[3]}. Select your exact dimensions and thickness on the product page.</p>
                <Link href={"/product/" + result.slug} className="mt-4 w-full flex items-center justify-center gap-2 rounded-lg bg-[#123449] text-white py-3 px-4 text-sm sm:text-base font-bold hover:bg-[#006eaf]">
                  View mattress &amp; price <ArrowRight size={18} aria-hidden="true" />
                </Link>
                <button type="button" onClick={restart} className="mt-3 flex items-center gap-2 font-semibold text-sm text-[#006eaf] hover:underline">
                  <RotateCcw size={16} aria-hidden="true" /> Start again
                </button>
              </div>
            </div>
            <p className="border-t border-slate-200 px-4 sm:px-7 py-3 text-xs sm:text-sm text-[#526672]">An indicative recommendation based on your comfort preferences.</p>
          </section>
        )}
      </div>
    </div>
  );
}
