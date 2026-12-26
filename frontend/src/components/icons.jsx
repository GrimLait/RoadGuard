/* RoadGuard — іконки та логотип (чистий SVG як React-компоненти).
Усі іконки: viewBox 24×24, stroke = currentColor, кольором керуйте через CSS `color`.
Позначка (нова) = у мокапах такої іконки не було, я додав її для повноти. */

import React from 'react';

const base = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
};
const svg = (children, sw = 2) =>
  function Icon({ size = 22, strokeWidth = sw, ...rest }) {
    return (
      <svg {...base} width={size} height={size} strokeWidth={strokeWidth} {...rest}>
        {children}
      </svg>
    );
  };

/* Логотип: жовтий квадрат із дорогою (48×48, rx 13). Не залежить від currentColor. */
export function Logo({ size = 56, ...rest }) {
  return (
    <svg width={size} height={size} viewBox="0 0 48 48" aria-hidden="true" {...rest}>
      <rect width="48" height="48" rx="13" fill="#FFC400" />
      <path d="M20 9h8l9 30H11z" fill="#0B0D10" />
      <path d="M24 13v6M24 23v6M24 33v4" stroke="#FFC400" strokeWidth="2.6" strokeLinecap="round" />
    </svg>
  );
}

/* Око (показати пароль) */
export const EyeIcon = svg(
  <>
    <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12z" />
    <circle cx="12" cy="12" r="3" />
  </>
);

/* Перекреслене око (нова; стан "пароль видно") — Feather, MIT */
export const EyeOffIcon = svg(
  <>
    <path d="M17.94 17.94A10.07 10.07 0 0 1 12 20c-7 0-11-8-11-8a18.45 18.45 0 0 1 5.06-5.94M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a18.5 18.5 0 0 1-2.16 3.19m-6.72-1.07a3 3 0 1 1-4.24-4.24" />
    <path d="M1 1l22 22" />
  </>
);

/* Фотокамера */
export const CameraIcon = svg(
  <>
    <path d="M4 8h3l2-3h6l2 3h3a1 1 0 0 1 1 1v10a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1V9a1 1 0 0 1 1-1z" />
    <circle cx="12" cy="14" r="3.5" />
  </>
);

/* Пошук (у мокапі strokeWidth 2.2) */
export const SearchIcon = svg(
  <>
    <circle cx="11" cy="11" r="7" />
    <path d="M20 20l-4-4" />
  </>,
  2.2
);

/* Фільтри (нова): у мокапі фільтри — текстові чіпи з крапками, окремої іконки не було */
export const FilterIcon = svg(
  <>
    <path d="M4 6h9M17 6h3M4 12h3M11 12h9M4 18h11M19 18h1" />
    <circle cx="15" cy="6" r="2" />
    <circle cx="9" cy="12" r="2" />
    <circle cx="17" cy="18" r="2" />
  </>
);

/* Моя локація (приціл) */
export const LocateIcon = svg(
  <>
    <circle cx="12" cy="12" r="7" />
    <circle cx="12" cy="12" r="2" />
    <path d="M12 2v3M12 19v3M2 12h3M19 12h3" />
  </>,
  2.2
);

/* Стрілки */
export const ChevronLeftIcon = svg(<path d="M15 5l-7 7 7 7" />, 2.2);
export const ChevronRightIcon = svg(<path d="M9 5l7 7-7 7" />, 2.2);

/* Завантажити фото */
export const UploadIcon = svg(
  <>
    <path d="M12 16V4" />
    <path d="M7 9l5-5 5 5" />
    <path d="M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
  </>
);

/* Інформація */
export const InfoIcon = svg(
  <>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 11v5" />
    <path d="M12 8h.01" />
  </>
);

/* Галочка (схвалити / виправлено) */
export const CheckIcon = svg(<path d="M5 12.5l4.5 4.5L19 7.5" />, 3);

/* Хрестик (відхилити) */
export const CloseIcon = svg(<path d="M6 6l12 12M18 6L6 18" />, 2.6);

/* Надіслати */
export const SendIcon = svg(
  <>
    <path d="M21 3L10 14" />
    <path d="M21 3l-7 18-4-7-7-4z" />
  </>,
  2.4
);

/* Геоточка (поле геолокації) */
export const PinIcon = svg(
  <>
    <path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" />
    <circle cx="12" cy="9.5" r="2.5" />
  </>
);

/* Профіль */
export const UserIcon = svg(
  <>
    <circle cx="12" cy="8" r="4" />
    <path d="M4 21c1-4.5 4-6 8-6s7 1.5 8 6" />
  </>,
  2.4
);

/* Знак дефекту на маркері карти */
export const DefectIcon = svg(
  <>
    <path d="M12 6v8" />
    <path d="M12 18h.01" />
  </>,
  3
);