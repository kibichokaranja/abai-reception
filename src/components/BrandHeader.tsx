import Image from "next/image";

type BrandHeaderProps = {
  compact?: boolean;
  /** Time-of-day greeting for authenticated staff (shown under the logo). */
  greeting?: string | null;
};

export function BrandHeader({
  compact = false,
  greeting = null,
}: BrandHeaderProps) {
  return (
    <header className="bg-abai-navy text-white shadow-md">
      <div
        className={`mx-auto flex max-w-3xl flex-col items-center justify-center px-4 ${
          compact ? "py-3" : "py-5 sm:py-7"
        }`}
      >
        <Image
          src="/abai-logo.png"
          alt="Abai Lodges & Spa — Exclusivity Redefined"
          width={compact ? 220 : 320}
          height={compact ? 90 : 131}
          className="h-auto w-[min(80vw,320px)]"
          priority
        />
        {greeting ? (
          <p
            className={`font-display text-center font-medium tracking-wide text-abai-gold ${
              compact ? "mt-2 text-base sm:text-lg" : "mt-3 text-lg sm:text-xl"
            }`}
          >
            {greeting}
          </p>
        ) : null}
      </div>
    </header>
  );
}
