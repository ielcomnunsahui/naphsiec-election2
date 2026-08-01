import logoAsset from "@/assets/naphs-logo.png.asset.json";

const sealUrl = logoAsset.url;

interface Props {
  size?: number;
  showText?: boolean;
  className?: string;
}

export function BrandMark({ size = 40, showText = true, className = "" }: Props) {
  return (
    <div className={`flex items-center gap-3 ${className}`}>
      <img
        src={sealUrl}
        alt="NAPHSIEC seal"
        width={size}
        height={size}
        className="rounded-full object-contain"
        style={{ width: size, height: size }}
      />
      {showText && (
        <div className="flex flex-col leading-tight">
          <span className="font-display text-sm font-semibold tracking-tight">NAPHSIEC</span>
          <span className="text-[10px] uppercase tracking-widest text-muted-foreground">
            E-Voting
          </span>
        </div>
      )}
    </div>
  );
}
