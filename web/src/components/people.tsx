import Image from "next/image";

const roles = ["Product designer", "Developer", "Photographer", "Video editor"];

export default function People() {
  return (
    <div className="grid grid-cols-2">
      {roles.map((role, i) => (
        <Image key={role} src={`/creative-${i}.webp`} alt={role} width={617} height={617}
          unoptimized className="aspect-square w-full object-cover" />
      ))}
    </div>
  );
}
