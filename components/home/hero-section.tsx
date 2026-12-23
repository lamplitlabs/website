import { Workbench } from "./workbench";

export function HeroSection() {
  return (
    <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-3 px-4 pb-4 pt-[5.25rem] text-center sm:px-6 md:flex-row md:gap-6 md:pb-6 md:pt-[5.5rem] md:text-left lg:px-8">
      <div>
        <h1 className="font-display text-[clamp(2.375rem,6.15vw,5rem)] font-medium leading-[0.99] tracking-[-0.055em]">
          Tools for learning{" "}
          <em className="block font-[Georgia,serif] font-normal text-primary">and building.</em>
        </h1>
        <p className="mt-3 max-w-[33.5rem] text-pretty leading-6 text-muted-foreground md:mt-5 lg:text-lg lg:leading-[1.5]">
          We make apps for German exam prep and tools for developers,
          from coding assistants to Azure diagrams.
        </p>
      </div>
      <Workbench />
    </div>
  );
}
