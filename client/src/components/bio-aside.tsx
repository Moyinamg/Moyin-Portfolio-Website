import { useId, useState } from "react";

type BioAsideProps = {
  before: string;
  phrase: "2 AM" | "two pixels";
  after: string;
};

export function BioAside({ before, phrase, after }: BioAsideProps) {
  const [open, setOpen] = useState(false);
  const id = useId();
  const pixel = phrase === "two pixels";
  return (
    <div className="text-base leading-relaxed text-[#151a2d]/85">
      <p>
        {before}
        <button
          type="button"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => setOpen(!open)}
          className={`inline-block rounded-sm font-semibold text-[#151a2d] underline decoration-dotted underline-offset-4 transition-[background-color,transform] duration-200 hover:bg-[#ffd84d] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#151a2d] aria-expanded:bg-[#20e6d6] motion-reduce:transition-none ${pixel && !open ? "translate-y-[2px]" : ""}`}
        >
          {phrase}
        </button>
        {after}
      </p>
      <div
        id={id}
        hidden={!open}
        className="mt-3 w-fit rotate-[-1deg] border-2 border-[#151a2d] bg-[#ffd84d] px-3 py-2 font-mono text-sm text-[#151a2d] shadow-[3px_3px_0_#151a2d]"
      >
        {pixel ? (
          <>
            <code>top: 2px → 0px</code> · There. Much better.
          </>
        ) : (
          <>
            02:01 Just writing down the idea.
            <br />
            02:03 <code>git init</code>
          </>
        )}
      </div>
    </div>
  );
}
