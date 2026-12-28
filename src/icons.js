import {
  createIcons,
  Trophy,
  BookOpen,
  BookText,
  Volume2,
  VolumeX,
  Clock,
  ThermometerSun,
  Sparkles,
  Leaf,
  Recycle,
  TriangleAlert,
  User,
  UserPlus,
  Hand,
  Pointer,
  Search,
  X,
  Trash2,
  RotateCcw,
  PauseCircle,
  CheckCircle2,
  XCircle,
  Lightbulb,
  Globe,
  Compass,
  Flame,
  Wind,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Layers,
  Package
} from 'lucide';

export const LUCIDE_ICON_MAP = {
  Trophy,
  BookOpen,
  BookText,
  Volume2,
  VolumeX,
  Clock,
  ThermometerSun,
  Sparkles,
  Leaf,
  Recycle,
  TriangleAlert,
  User,
  UserPlus,
  Hand,
  Pointer,
  Search,
  X,
  Trash2,
  RotateCcw,
  PauseCircle,
  CheckCircle2,
  XCircle,
  Lightbulb,
  Globe,
  Compass,
  Flame,
  Wind,
  ChevronUp,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Layers,
  Package
};

// Render any Lucide icon definition directly as an inline SVG string for dynamic UI templates
export function lucideSvg(iconDef, cls = 'w-4 h-4 inline-block shrink-0', strokeWidth = 2.2) {
  if (!iconDef) return '';
  const children = iconDef
    .map(([tag, attrs]) => {
      const attrStr = Object.entries(attrs)
        .map(([k, v]) => `${k}="${v}"`)
        .join(' ');
      return `<${tag} ${attrStr} />`;
    })
    .join('');

  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="${strokeWidth}" stroke-linecap="round" stroke-linejoin="round" class="${cls}" aria-hidden="true">${children}</svg>`;
}

// Custom High-Detail Colorful Vector Icons (Tet Festive & Educational Badges)
export const CUSTOM_SVGS = {
  // Bao Lì Xì Đỏ Vàng
  lixi: (cls = 'w-4 h-4 inline-block shrink-0') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="${cls}" aria-hidden="true">
      <rect x="5" y="2" width="14" height="20" rx="2.5" fill="#dc2626" stroke="#fde047" stroke-width="1.6"/>
      <path d="M5 7.5C8.5 10.5 15.5 10.5 19 7.5" fill="none" stroke="#fde047" stroke-width="1.5"/>
      <circle cx="12" cy="11" r="2.6" fill="#facc15"/>
      <path d="M9.5 16.5h5" stroke="#fef08a" stroke-width="1.4" stroke-linecap="round"/>
    </svg>
  `,
  // Đèn Lồng Tết
  lantern: (cls = 'w-5 h-5 inline-block shrink-0') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="${cls}" aria-hidden="true">
      <line x1="12" y1="1" x2="12" y2="4" stroke="#facc15" stroke-width="1.8" stroke-linecap="round"/>
      <rect x="8.5" y="3.5" width="7" height="2" rx="0.8" fill="#facc15"/>
      <ellipse cx="12" cy="11" rx="7" ry="5.8" fill="#ef4444" stroke="#fde047" stroke-width="1.5"/>
      <ellipse cx="12" cy="11" rx="3.4" ry="5.6" fill="none" stroke="#fde047" stroke-width="1.1" opacity="0.8"/>
      <rect x="8.5" y="16.3" width="7" height="2" rx="0.8" fill="#facc15"/>
      <path d="M10.5 18.3v3.5M12 18.3v4.2M13.5 18.3v3.5" stroke="#facc15" stroke-width="1.4" stroke-linecap="round"/>
    </svg>
  `,
  // Hoa Mai Vàng 5 Cánh
  mai: (cls = 'w-4 h-4 inline-block shrink-0') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="${cls}" aria-hidden="true">
      <circle cx="12" cy="5.5" r="3.4" fill="#facc15"/>
      <circle cx="18.2" cy="10" r="3.4" fill="#eab308"/>
      <circle cx="15.8" cy="17.2" r="3.4" fill="#facc15"/>
      <circle cx="8.2" cy="17.2" r="3.4" fill="#eab308"/>
      <circle cx="5.8" cy="10" r="3.4" fill="#facc15"/>
      <circle cx="12" cy="11.6" r="2.3" fill="#dc2626" stroke="#fef9c3" stroke-width="1"/>
    </svg>
  `,
  // Huy chương Top 1 - 2 - 3
  medal1: (cls = 'w-5 h-5 inline-block shrink-0') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="${cls}" aria-hidden="true">
      <path d="M7 2h4l1 5-3 1zM17 2h-4l-1 5 3 1z" fill="#ef4444"/>
      <circle cx="12" cy="14" r="7" fill="#facc15" stroke="#fef9c3" stroke-width="1.6"/>
      <text x="12" y="17" text-anchor="middle" font-size="9" font-weight="900" fill="#78350f" font-family="sans-serif">1</text>
    </svg>
  `,
  medal2: (cls = 'w-5 h-5 inline-block shrink-0') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="${cls}" aria-hidden="true">
      <path d="M7 2h4l1 5-3 1zM17 2h-4l-1 5 3 1z" fill="#38bdf8"/>
      <circle cx="12" cy="14" r="7" fill="#cbd5e1" stroke="#f8fafc" stroke-width="1.6"/>
      <text x="12" y="17" text-anchor="middle" font-size="9" font-weight="900" fill="#1e293b" font-family="sans-serif">2</text>
    </svg>
  `,
  medal3: (cls = 'w-5 h-5 inline-block shrink-0') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" class="${cls}" aria-hidden="true">
      <path d="M7 2h4l1 5-3 1zM17 2h-4l-1 5 3 1z" fill="#fb923c"/>
      <circle cx="12" cy="14" r="7" fill="#d97706" stroke="#fde68a" stroke-width="1.6"/>
      <text x="12" y="17" text-anchor="middle" font-size="9" font-weight="900" fill="#451a03" font-family="sans-serif">3</text>
    </svg>
  `,
  // Cờ Việt Nam & Badge Tiếng Anh sắc nét trên mọi thiết bị
  flagVN: (cls = 'w-4 h-3 inline-block shrink-0 rounded-[2px]') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 16" class="${cls}" aria-hidden="true">
      <rect width="24" height="16" rx="2" fill="#da251d"/>
      <polygon points="12,3.2 13.3,7.1 17.4,7.1 14.1,9.5 15.3,13.4 12,11 8.7,13.4 9.9,9.5 6.6,7.1 10.7,7.1" fill="#ffff00"/>
    </svg>
  `,
  flagEN: (cls = 'w-4 h-3 inline-block shrink-0 rounded-[2px]') => `
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 16" class="${cls}" aria-hidden="true">
      <rect width="24" height="16" rx="2" fill="#012169"/>
      <path d="M0,0 L24,16 M24,0 L0,16" stroke="#ffffff" stroke-width="2.8"/>
      <path d="M0,0 L24,16 M24,0 L0,16" stroke="#C8102E" stroke-width="1.4"/>
      <path d="M12,0 V16 M0,8 H24" stroke="#ffffff" stroke-width="4.4"/>
      <path d="M12,0 V16 M0,8 H24" stroke="#C8102E" stroke-width="2.4"/>
    </svg>
  `
};

export function initStaticIcons() {
  createIcons({ icons: LUCIDE_ICON_MAP });
  document.querySelectorAll('[data-custom-icon]').forEach((el) => {
    const key = el.getAttribute('data-custom-icon');
    const cls = el.getAttribute('data-icon-class') || 'w-4 h-4 inline-block shrink-0';
    if (CUSTOM_SVGS[key]) {
      el.innerHTML = CUSTOM_SVGS[key](cls);
    }
  });
}
