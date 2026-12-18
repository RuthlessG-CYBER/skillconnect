import Link from "next/link";

export default function Brand({inverse = false}: {inverse?: boolean} = {}) {
  return (
    <Link href="/" aria-label="SkillConnect home" className="inline-flex items-center gap-2 text-xl font-semibold tracking-tight">
      <span aria-hidden className={`grid size-9 place-items-center rounded-[12px] text-xl font-extrabold ${inverse ? "bg-white text-primary" : "bg-primary text-white"}`}>S</span>
      <span>SkillConnect<span className={inverse ? "text-white" : "text-primary"}>.</span></span>
    </Link>
  );
}
