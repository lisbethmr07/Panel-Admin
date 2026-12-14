interface BrandMarkProps {
  tone?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  className?: string;
}

const markSize: Record<NonNullable<BrandMarkProps["size"]>, { box: string; text: string; dot: string }> = {
  sm: { box: "h-8 w-8", text: "text-[15px]", dot: "h-[5px] w-[5px]" },
  md: { box: "h-10 w-10", text: "text-[19px]", dot: "h-1.5 w-1.5" },
  lg: { box: "h-14 w-14", text: "text-[26px]", dot: "h-2 w-2" },
};

export function BrandMark({ tone = "light", size = "md", className = "" }: BrandMarkProps) {
  const dims = markSize[size];
  const letter = tone === "light" ? "text-background-50" : "text-foreground-950";

  return (
    <span
      className={`brand-mark relative flex shrink-0 items-center justify-center ${dims.box} ${className}`}
      aria-hidden="true"
    >
      <span className={`brand-orbit brand-orbit-live absolute inset-0 ${dims.box}`} />
      <span className={`brand-mark-dot absolute -left-[1px] top-1/2 -translate-y-1/2 rounded-full ${dims.dot}`} />
      <span className={`brand-mark-dot absolute -right-[1px] top-1/2 -translate-y-1/2 rounded-full ${dims.dot}`} />
      <span className={`relative font-heading font-bold leading-none tracking-tight ${dims.text} ${letter}`}>
        N
      </span>
    </span>
  );
}

interface BrandLogoProps {
  tone?: "light" | "dark";
  size?: "sm" | "md" | "lg";
  showTagline?: boolean;
  className?: string;
}

export default function BrandLogo({
  tone = "light",
  size = "md",
  showTagline = true,
  className = "",
}: BrandLogoProps) {
  const nameTone = tone === "light" ? "text-background-50" : "text-foreground-950";
  const tagTone = tone === "light" ? "text-accent-400" : "text-primary-700";
  const nameSize = size === "lg" ? "text-[26px]" : size === "sm" ? "text-base" : "text-xl";

  return (
    <div className={`flex items-center gap-2.5 ${className}`}>
      <BrandMark tone={tone} size={size} />
      <div className="min-w-0">
        <p className={`font-heading font-semibold leading-none tracking-tight ${nameSize} ${nameTone}`}>
          Nexora
        </p>
        {showTagline && (
          <p className={`mt-1 text-[9px] font-medium uppercase leading-none tracking-[0.34em] ${tagTone}`}>
            Digital
          </p>
        )}
      </div>
    </div>
  );
}