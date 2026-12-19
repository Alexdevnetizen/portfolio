import { TECH_ICONS, type TechLogoName } from "@/data/tech-icons";

export function TechLogo({
  name,
  className,
}: {
  name: TechLogoName;
  className?: string;
}) {
  return (
    <span
      aria-hidden="true"
      className={`tech-logo inline-flex shrink-0 items-center justify-center ${className ?? ""}`}
      dangerouslySetInnerHTML={{ __html: TECH_ICONS[name] }}
    />
  );
}
