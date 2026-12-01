import "./ProsesIlustrasi.css";

// Ilustrasi vektor untuk bagian "Cara Kerja Kami". Warna diatur lewat kelas di ProsesIlustrasi.css.
const Svg = ({ children }) => (
  <svg className="step-svg" viewBox="0 0 320 180" aria-hidden="true" focusable="false">
    {children}
  </svg>
);

// Jendela browser kecil yang dipakai bersama
const Jendela = ({ x, y, w, h }) => (
  <>
    <rect className="sa-panel" x={x} y={y} width={w} height={h} rx="10" />
    <rect className="sa-line" x={x} y={y} width={w} height="22" rx="10" />
    <rect className="sa-line" x={x} y={y + 12} width={w} height="10" />
    <circle className="sa-mute" cx={x + 14} cy={y + 11} r="3" />
    <circle className="sa-mute" cx={x + 25} cy={y + 11} r="3" />
    <circle className="sa-mute" cx={x + 36} cy={y + 11} r="3" />
  </>
);

function Konsultasi() {
  return (
    <Svg>
      <circle className="sa-soft" cx="34" cy="44" r="13" />
      <rect className="sa-panel" x="54" y="22" width="158" height="44" rx="12" />
      <rect className="sa-line" x="68" y="34" width="112" height="6" rx="3" />
      <rect className="sa-line" x="68" y="47" width="76" height="6" rx="3" />

      <rect className="sa-acc" x="108" y="80" width="158" height="44" rx="12" />
      <rect className="sa-white" x="122" y="92" width="112" height="6" rx="3" opacity="0.9" />
      <rect className="sa-white" x="122" y="105" width="70" height="6" rx="3" opacity="0.6" />
      <circle className="sa-ring" cx="288" cy="102" r="13" />
      <circle className="sa-acc" cx="288" cy="102" r="5" />

      <rect className="sa-panel" x="54" y="138" width="60" height="28" rx="14" />
      <circle className="sa-soft" cx="71" cy="152" r="3.5" />
      <circle className="sa-soft" cx="84" cy="152" r="3.5" opacity="0.7" />
      <circle className="sa-soft" cx="97" cy="152" r="3.5" opacity="0.4" />
    </Svg>
  );
}

function Desain() {
  return (
    <Svg>
      <Jendela x="52" y="16" w="216" h="148" />
      <rect className="sa-acc" x="68" y="48" width="184" height="44" rx="6" opacity="0.92" />
      <rect className="sa-white" x="80" y="59" width="88" height="8" rx="4" />
      <rect className="sa-white" x="80" y="73" width="58" height="5" rx="2.5" opacity="0.6" />
      <rect className="sa-line" x="68" y="102" width="56" height="48" rx="6" />
      <rect className="sa-line" x="130" y="102" width="56" height="48" rx="6" />
      <rect className="sa-line" x="192" y="102" width="60" height="48" rx="6" />
      <rect className="sa-soft" x="76" y="110" width="40" height="18" rx="4" opacity="0.8" />
      <rect className="sa-mute" x="76" y="134" width="30" height="5" rx="2.5" opacity="0.5" />

      {/* palet warna */}
      <circle className="sa-soft sa-cut" cx="246" cy="152" r="14" />
      <circle className="sa-acc sa-cut" cx="268" cy="152" r="14" />

      {/* kursor */}
      <path className="sa-white sa-cut" d="M222 96 L222 126 L230 118 L236 132 L242 129 L236 115 L247 115 Z" />
    </Svg>
  );
}

const BARIS_KODE = [
  [["sa-soft", 46, 34], ["sa-line", 86, 62]],
  [["sa-acc", 58, 52], ["sa-line", 116, 44]],
  [["sa-line", 58, 30], ["sa-soft", 92, 60], ["sa-line", 156, 22]],
  [["sa-acc", 58, 70]],
  [["sa-line", 58, 44], ["sa-acc", 106, 36]],
  [["sa-soft", 46, 26], ["sa-line", 76, 70]],
];

function Pengerjaan() {
  return (
    <Svg>
      <Jendela x="28" y="20" w="182" h="136" />
      {BARIS_KODE.map((baris, i) =>
        baris.map(([kelas, x, w], j) => (
          <rect key={`${i}-${j}`} className={kelas} x={x} y={52 + i * 16} width={w} height="6" rx="3" />
        ))
      )}

      {/* ponsel */}
      <rect className="sa-panel sa-edge" x="228" y="30" width="64" height="120" rx="12" />
      <rect className="sa-line" x="249" y="37" width="22" height="4" rx="2" />
      <rect className="sa-acc" x="237" y="52" width="46" height="28" rx="4" />
      <rect className="sa-line" x="237" y="88" width="46" height="8" rx="4" />
      <rect className="sa-line" x="237" y="102" width="30" height="8" rx="4" />
      <rect className="sa-soft" x="237" y="124" width="46" height="12" rx="6" />
    </Svg>
  );
}

function Online() {
  return (
    <Svg>
      <Jendela x="44" y="16" w="232" h="148" />
      <rect className="sa-panel" x="86" y="22" width="148" height="10" rx="5" />

      <rect className="sa-line" x="60" y="62" width="32" height="6" rx="3" />
      <rect className="sa-line" x="60" y="76" width="22" height="6" rx="3" />
      <rect className="sa-line" x="228" y="62" width="32" height="6" rx="3" />
      <rect className="sa-line" x="238" y="76" width="22" height="6" rx="3" />

      {/* bola dunia */}
      <circle className="sa-glow" cx="160" cy="104" r="44" />
      <circle className="sa-stroke-acc" cx="160" cy="104" r="40" />
      <ellipse className="sa-stroke-soft" cx="160" cy="104" rx="17" ry="40" />
      <line className="sa-stroke-soft" x1="120" y1="104" x2="200" y2="104" />
      <path className="sa-stroke-soft" d="M127 84 Q160 92 193 84" />
      <path className="sa-stroke-soft" d="M127 124 Q160 116 193 124" />

      {/* tanda berhasil */}
      <circle className="sa-acc sa-cut" cx="204" cy="68" r="17" />
      <path className="sa-check" d="M196 68 l6 6 l11 -13" />
    </Svg>
  );
}

export const LANGKAH = [
  { judul: "Konsultasi", teks: "Anda ceritakan usaha dan kebutuhan. Kami bantu pilih paket yang pas.", Art: Konsultasi },
  { judul: "Desain", teks: "Kami susun tampilan dan isi halaman, lalu Anda tinjau sebelum lanjut.", Art: Desain },
  { judul: "Pengerjaan", teks: "Website dibangun dan diuji di ponsel maupun komputer.", Art: Pengerjaan },
  { judul: "Online", teks: "Website tayang dan siap dipakai menerima pesanan atau pertanyaan.", Art: Online },
];

/* ================= Ilustrasi bagian lain: Tentang, Visi, Keunggulan, Konsultasi ================= */


const SvgIl = ({ children }) => (
  <svg className="il-svg" viewBox="0 0 320 180" aria-hidden="true" focusable="false">
    {children}
  </svg>
);

/* ---------- Tentang Kami: toko lokal dan peta di ponsel ---------- */
export function IlTentang() {
  return (
    <SvgIl>
      <rect className="sa-line" x="30" y="150" width="190" height="5" rx="2.5" />

      {/* bangunan toko */}
      <rect className="sa-panel" x="62" y="64" width="146" height="86" />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <rect key={i} className={i % 2 ? "sa-soft" : "sa-acc"} x={56 + i * 26} y="44" width="26" height="22" />
      ))}
      <rect className="sa-acc" x="98" y="22" width="84" height="16" rx="4" />
      <rect className="sa-white" x="110" y="28" width="60" height="4" rx="2" opacity="0.85" />
      <rect className="sa-line" x="120" y="96" width="42" height="54" rx="3" />
      <circle className="sa-soft" cx="154" cy="124" r="2.5" />
      <rect className="sa-line" x="72" y="86" width="36" height="30" rx="3" />
      <rect className="sa-line" x="170" y="86" width="30" height="30" rx="3" />

      {/* ponsel dengan penanda lokasi */}
      <rect className="sa-panel sa-edge" x="238" y="34" width="56" height="112" rx="10" />
      <rect className="sa-line" x="254" y="40" width="24" height="4" rx="2" />
      <rect className="sa-glow" x="246" y="54" width="40" height="52" rx="4" />
      <path className="sa-acc" d="M258 86 L266 102 L274 86 Z" />
      <circle className="sa-acc" cx="266" cy="80" r="11" />
      <circle className="sa-white" cx="266" cy="80" r="4" />
      <rect className="sa-line" x="246" y="114" width="40" height="6" rx="3" />
      <rect className="sa-soft" x="246" y="126" width="26" height="6" rx="3" />
    </SvgIl>
  );
}

/* ---------- Visi: gunung, bendera, dan jalur menuju puncak ---------- */
export function IlVisi() {
  return (
    <SvgIl>
      <circle className="sa-soft" cx="252" cy="48" r="18" opacity="0.9" />
      <path className="sa-line" d="M10 156 L96 72 L146 122 L204 60 L310 156 Z" />
      <path className="sa-panel sa-edge" d="M56 156 L150 84 L248 156 Z" />
      <path className="sa-white" d="M150 84 L136 95 L146 93 L150 99 L156 93 L165 95 Z" opacity="0.9" />
      <path className="sa-dash" d="M112 156 Q150 132 172 112 T 200 82" />
      <line className="sa-pole" x1="204" y1="60" x2="204" y2="34" />
      <path className="sa-acc" d="M204 34 L230 42 L204 50 Z" />
      <rect className="sa-panel" x="0" y="154" width="320" height="26" />
    </SvgIl>
  );
}

/* ---------- Keunggulan ---------- */
function IlWaktu() {
  return (
    <SvgIl>
      {/* kalender */}
      <rect className="sa-panel" x="40" y="46" width="62" height="70" rx="8" />
      <rect className="sa-acc" x="40" y="46" width="62" height="16" rx="8" />
      <rect className="sa-acc" x="40" y="54" width="62" height="8" />
      {[0, 1, 2].map((r) =>
        [0, 1, 2].map((c) => (
          <rect key={`${r}${c}`} className={r === 1 && c === 1 ? "sa-soft" : "sa-line"} x={50 + c * 16} y={72 + r * 14} width="10" height="8" rx="2" />
        ))
      )}

      {/* jam */}
      <circle className="sa-glow" cx="190" cy="92" r="58" />
      <circle className="sa-panel" cx="190" cy="92" r="46" />
      <circle className="sa-stroke-acc" cx="190" cy="92" r="46" />
      <line className="sa-tick" x1="190" y1="54" x2="190" y2="60" />
      <line className="sa-tick" x1="228" y1="92" x2="222" y2="92" />
      <line className="sa-tick" x1="190" y1="130" x2="190" y2="124" />
      <line className="sa-tick" x1="152" y1="92" x2="158" y2="92" />
      <line className="sa-hand" x1="190" y1="92" x2="190" y2="66" />
      <line className="sa-hand" x1="190" y1="92" x2="209" y2="102" />
      <circle className="sa-acc" cx="190" cy="92" r="4" />

      <circle className="sa-acc sa-cut" cx="238" cy="132" r="17" />
      <path className="sa-check" d="M230 132 l6 6 l11 -13" />
    </SvgIl>
  );
}

function IlPonsel() {
  return (
    <SvgIl>
      {/* laptop */}
      <rect className="sa-panel" x="28" y="62" width="104" height="68" rx="6" />
      <rect className="sa-acc" x="38" y="72" width="84" height="22" rx="3" />
      <rect className="sa-line" x="38" y="102" width="40" height="6" rx="3" />
      <rect className="sa-line" x="38" y="114" width="60" height="6" rx="3" />
      <rect className="sa-line" x="16" y="130" width="128" height="7" rx="3.5" />

      {/* ponsel */}
      <rect className="sa-panel sa-edge" x="176" y="16" width="86" height="148" rx="14" />
      <rect className="sa-line" x="204" y="24" width="30" height="5" rx="2.5" />
      <rect className="sa-acc" x="188" y="40" width="62" height="38" rx="5" />
      <rect className="sa-white" x="196" y="50" width="34" height="6" rx="3" opacity="0.9" />
      <rect className="sa-white" x="196" y="62" width="22" height="4" rx="2" opacity="0.6" />
      <rect className="sa-line" x="188" y="88" width="62" height="10" rx="4" />
      <rect className="sa-line" x="188" y="104" width="42" height="10" rx="4" />
      <rect className="sa-soft" x="188" y="128" width="62" height="16" rx="8" />
    </SvgIl>
  );
}

function IlHarga() {
  return (
    <SvgIl>
      <path className="sa-acc" d="M52 52 H168 L232 92 L168 132 H52 Q44 132 44 124 V60 Q44 52 52 52 Z" />
      <circle className="sa-panel" cx="66" cy="92" r="7" />
      <rect className="sa-white" x="88" y="76" width="74" height="9" rx="4.5" />
      <rect className="sa-white" x="88" y="94" width="48" height="7" rx="3.5" opacity="0.65" />

      {/* tumpukan koin */}
      {[0, 1, 2].map((i) => (
        <ellipse key={i} className="sa-soft sa-cut" cx="262" cy={146 - i * 12} rx="28" ry="9" />
      ))}
      <rect className="sa-line" x="30" y="146" width="130" height="6" rx="3" />
    </SvgIl>
  );
}

export const IL_KEUNGGULAN = [IlWaktu, IlPonsel, IlHarga];

/* ---------- Konsultasi: jendela percakapan ---------- */
export function IlKonsultasi() {
  return (
    <SvgIl>
      <rect className="sa-panel" x="40" y="14" width="240" height="152" rx="14" />
      <circle className="sa-soft" cx="66" cy="38" r="9" />
      <rect className="sa-line" x="82" y="33" width="76" height="8" rx="4" />
      <rect className="sa-line" x="40" y="54" width="240" height="2" />

      <rect className="sa-line" x="58" y="68" width="124" height="26" rx="10" />
      <rect className="sa-mute" x="70" y="78" width="80" height="6" rx="3" opacity="0.5" />
      <rect className="sa-acc" x="118" y="102" width="146" height="26" rx="10" />
      <rect className="sa-white" x="130" y="112" width="96" height="6" rx="3" opacity="0.85" />

      <rect className="sa-line" x="56" y="140" width="170" height="16" rx="8" />
      <circle className="sa-acc" cx="250" cy="148" r="13" />
      <path className="sa-check" d="M244 148 H256 M251 142 L257 148 L251 154" />
    </SvgIl>
  );
}