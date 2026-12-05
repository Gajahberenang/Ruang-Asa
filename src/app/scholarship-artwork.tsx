import type { Scholarship } from "@/lib/scholarships";

function artworkFor(item: Scholarship) {
  if (item.id === "bank-indonesia") return "finance";
  if (item.id === "sobat-bumi") return "nature";
  if (["chevening", "australia-awards", "fulbright", "erasmus-mundus", "daad", "mext", "lpdp"].includes(item.id)) return "global";
  if (["baznas-cendekia", "djarum-plus", "kse", "teladan", "paragon-scholarship-program"].includes(item.id)) return "community";
  if (item.fields.some((field) => /Teknik|Sains|Teknologi/i.test(field))) return "science";
  return "study";
}

export function ScholarshipArtwork({ item }: { item: Scholarship }) {
  const kind = artworkFor(item);
  return (
    <svg
      className={`scholarship-artwork scholarship-artwork--${kind}`}
      viewBox="0 0 240 180"
      fill="none"
      aria-hidden="true"
      focusable="false"
    >
      <circle cx="120" cy="88" r="67" fill="white" fillOpacity=".08" />
      <circle cx="120" cy="88" r="54" stroke="white" strokeOpacity=".16" />
      {kind === "study" && (
        <g>
          <path d="m75 73 45-22 45 22-45 21-45-21Z" fill="#FFE0A8" />
          <path d="M92 82v20c16 10 40 10 56 0V82l-28 13-28-13Z" fill="#FFF8EC" />
          <path d="m164 74 9 4v25" stroke="#FFE0A8" strokeWidth="4" strokeLinecap="round" />
          <circle cx="173" cy="107" r="5" fill="#E5384A" />
          <path d="M74 120c17-8 32-6 46 3v23c-15-9-30-10-46-3v-23Zm92 0c-17-8-32-6-46 3v23c15-9 30-10 46-3v-23Z" fill="#FFF8EC" />
          <path d="M83 127c10-4 19-4 28 1m46-1c-10-4-19-4-28 1" stroke="#D8AEB2" strokeWidth="3" strokeLinecap="round" />
        </g>
      )}
      {kind === "finance" && (
        <g>
          <path d="M71 133h98" stroke="white" strokeOpacity=".7" strokeWidth="4" strokeLinecap="round" />
          <rect x="82" y="106" width="18" height="27" rx="4" fill="#FFD49A" />
          <rect x="111" y="88" width="18" height="45" rx="4" fill="#FFF1DA" />
          <rect x="140" y="69" width="18" height="64" rx="4" fill="#E5384A" />
          <path d="m80 94 32-20 23 9 31-31" stroke="#FFE0A8" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <path d="m154 52 12-1-2 12" stroke="#FFE0A8" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {kind === "nature" && (
        <g>
          <path d="M120 139V75m0 36c-3-22-21-35-43-34 2 22 17 35 43 34Zm0-17c4-23 23-37 46-35-3 23-19 37-46 35Z" fill="#E8FFD6" fillOpacity=".92" />
          <path d="M120 111c-4-20-18-29-33-29m33 9c4-19 18-29 34-29" stroke="#7EBB83" strokeWidth="4" strokeLinecap="round" />
          <path d="M84 142h72" stroke="#FFE0A8" strokeWidth="5" strokeLinecap="round" />
          <circle cx="77" cy="65" r="5" fill="#FFE0A8" />
          <circle cx="166" cy="55" r="4" fill="white" />
        </g>
      )}
      {kind === "global" && (
        <g>
          <circle cx="120" cy="88" r="40" fill="#D9F0FF" fillOpacity=".16" stroke="#F4F7FF" strokeWidth="4" />
          <path d="M80 88h80M120 48c-14 12-20 25-20 40s6 28 20 40m0-80c14 12 20 25 20 40s-6 28-20 40M88 66c19 10 45 10 64 0m-64 44c19-10 45-10 64 0" stroke="#F4F7FF" strokeOpacity=".82" strokeWidth="3" />
          <path d="M54 111c13 28 40 45 69 45 26 0 47-11 63-31" stroke="#FFE0A8" strokeWidth="4" strokeLinecap="round" strokeDasharray="5 8" />
          <path d="m179 126 8 9 12-1" stroke="#FFE0A8" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      )}
      {kind === "community" && (
        <g>
          <circle cx="92" cy="78" r="14" fill="#FFD5B5" />
          <circle cx="148" cy="78" r="14" fill="#FFE8C9" />
          <circle cx="120" cy="65" r="16" fill="#FFF8EC" />
          <path d="M62 132c2-20 13-31 30-31s28 11 30 31v9H62v-9Zm56-13c4-17 14-26 30-26s26 11 30 31v17h-60v-22Z" fill="#FFF8EC" />
          <path d="M120 107c-8-8-20 4-11 13l11 11 11-11c9-9-3-21-11-13Z" fill="#E5384A" />
        </g>
      )}
      {kind === "science" && (
        <g>
          <ellipse cx="120" cy="88" rx="48" ry="19" stroke="#FFF8EC" strokeWidth="4" />
          <ellipse cx="120" cy="88" rx="48" ry="19" stroke="#FFD49A" strokeWidth="4" transform="rotate(60 120 88)" />
          <ellipse cx="120" cy="88" rx="48" ry="19" stroke="#F6A2AD" strokeWidth="4" transform="rotate(120 120 88)" />
          <circle cx="120" cy="88" r="9" fill="#FFE0A8" />
          <circle cx="160" cy="65" r="6" fill="#E5384A" />
        </g>
      )}
    </svg>
  );
}

