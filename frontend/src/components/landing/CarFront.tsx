/** Voiture vue de face : le prix est écrit sur le pare-brise, l'année sur la plaque. */
export default function CarFront({
  color,
  price,
  year,
}: {
  color: string;
  price: string;
  year: number;
}) {
  return (
    <svg
      viewBox="0 0 640 480"
      role="img"
      aria-label={`Voiture de ${year} affichée à ${price} roupies`}
      className="block w-full"
    >
      <defs>
        <linearGradient id="glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#27465a" />
          <stop offset="1" stopColor="#13242f" />
        </linearGradient>
        <linearGradient id="shade" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".38" />
        </linearGradient>
      </defs>

      <path d="M40 462Q320 436 600 462Q620 474 560 478H80Q20 474 40 462Z" fill="#000" opacity=".45" />
      <rect x="88" y="372" width="78" height="98" rx="16" fill="#0c0d0f" />
      <rect x="474" y="372" width="78" height="98" rx="16" fill="#0c0d0f" />

      {/* rétroviseurs */}
      <path d="M150 226L98 214Q82 212 80 230Q80 250 98 250L146 246Z" fill={color} />
      <path d="M490 226L542 214Q558 212 560 230Q560 250 542 250L494 246Z" fill={color} />
      <path d="M150 238L82 236Q84 250 98 250L146 246Z" fill="#000" opacity=".3" />
      <path d="M490 238L558 236Q556 250 542 250L494 246Z" fill="#000" opacity=".3" />

      {/* habitacle */}
      <path d="M138 262L190 84Q200 54 236 48Q320 38 404 48Q440 54 450 84L502 262Z" fill={color} />
      <path d="M200 74Q210 56 238 52Q320 43 402 52Q430 56 440 74Q320 54 200 74Z" fill="#fff" opacity=".35" />
      <path d="M168 246L208 100Q214 82 234 79Q320 70 406 79Q426 82 432 100L472 246Q320 228 168 246Z" fill="url(#glass)" />
      <path d="M236 79L270 76L214 240L170 246L208 100Q214 82 236 79Z" fill="#fff" opacity=".09" />

      {/* carrosserie */}
      <path d="M76 398Q64 330 78 296Q90 266 138 254Q320 228 502 254Q550 266 562 296Q576 330 564 398L554 428Q550 440 530 440H110Q90 440 86 428Z" fill={color} />
      <path d="M142 262Q320 238 498 262L474 312Q320 298 166 312Z" fill="#fff" opacity=".2" />
      <path d="M76 398Q68 356 72 322Q320 352 568 322Q572 356 564 398L554 428Q550 440 530 440H110Q90 440 86 428Z" fill="url(#shade)" />

      {/* phares */}
      <path d="M88 306Q128 304 184 326L194 352Q132 354 92 338Z" fill="#0c0d0f" />
      <path d="M552 306Q512 304 456 326L446 352Q508 354 548 338Z" fill="#0c0d0f" />
      <circle cx="126" cy="328" r="13" fill="#fff6d6" />
      <circle cx="162" cy="337" r="10" fill="#fff6d6" />
      <circle cx="514" cy="328" r="13" fill="#fff6d6" />
      <circle cx="478" cy="337" r="10" fill="#fff6d6" />

      {/* calandre et pare-chocs */}
      <path d="M208 328H432L422 356H218Z" fill="#0c0d0f" />
      <path d="M212 337H428M216 346H424" stroke="#6d7178" strokeWidth="2.5" />
      <path d="M176 408H464L446 430H194Z" fill="#0c0d0f" />
      <circle cx="122" cy="402" r="11" fill="#0c0d0f" />
      <circle cx="518" cy="402" r="11" fill="#0c0d0f" />
      <circle cx="122" cy="402" r="6" fill="#fff6d6" />
      <circle cx="518" cy="402" r="6" fill="#fff6d6" />

      <rect x="250" y="364" width="140" height="38" rx="5" fill="#fff" />
      <rect x="254" y="368" width="132" height="30" rx="3" fill="none" stroke="#17181c" strokeWidth="2" />
      <text x="320" y="393" textAnchor="middle" fontSize="27" fontWeight="700" letterSpacing="3" fill="#17181c" className="font-display">
        {year}
      </text>

      <g textAnchor="middle" fill="#fff" className="font-marker" transform="rotate(-3 320 160)">
        <text x="320" y="170" fontSize="52">{price}</text>
        <text x="320" y="208" fontSize="25">roupies</text>
      </g>
    </svg>
  );
}
