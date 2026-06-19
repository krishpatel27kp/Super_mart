import type { Config } from 'tailwindcss';

const config: Config = {
  content: [
    './src/pages/**/*.{js,ts,jsx,tsx,mdx}',
    './src/components/**/*.{js,ts,jsx,tsx,mdx}',
    './src/app/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // ── Organic / Natural Palette ──────────────────────────────
        // Core semantic tokens
        'background':           '#FDFCF8', // Off-white, Rice Paper
        'foreground':           '#2C2C24', // Deep Loam / Charcoal
        'primary':              '#5D7052', // Moss Green
        'primary-foreground':   '#F3F4F1', // Pale Mist
        'secondary':            '#C18C5D', // Terracotta / Clay
        'secondary-foreground': '#FFFFFF',
        'accent':               '#E6DCCD', // Sand / Beige
        'accent-foreground':    '#4A4A40', // Bark
        'muted':                '#F0EBE5', // Stone
        'muted-foreground':     '#78786C', // Dried Grass
        'border':               '#DED8CF', // Raw Timber
        'destructive':          '#A85448', // Burnt Sienna

        // ── Legacy / Compatibility Aliases (keep entire codebase working) ──
        'brand':                '#5D7052', // → primary (Moss Green)
        'brand-dark':           '#3E5038', // → primary darkened
        'brand-light':          '#7A9170', // → primary lightened
        'brand-pale':           '#EAF0E6', // → primary/10 tint
        'brand-muted':          '#C2CEBC', // → primary/30 tint
        'forest':               '#5D7052',
        'leaf':                 '#7A9170',
        'moss':                 '#3E5038',
        'sage':                 '#C2CEBC',
        'foam':                 '#EAF0E6',
        'mint':                 '#EAF0E6',
        'parchment':            '#FDFCF8',
        'mist':                 '#78786C',

        // ── Surfaces ──
        'surface':              '#FDFCF8',
        'surface-2':            '#F7F4EF',
        'surface-3':            '#F0EBE5',

        // ── Typography ──
        'ink':                  '#2C2C24',
        'body':                 '#4A4A40',

        // ── Semantic ──
        'success':              '#5D7052',
        'warning':              '#C18C5D',
        'danger':               '#A85448',
        'info':                 '#5B738B',
        'wa-green':             '#25D366',

        // Keep pure white/black
        'white':                '#FFFFFF',
        'black':                '#000000',
      },
      borderRadius: {
        // Named organic variants (extend defaults, don't override)
        '12':   '12px',
        '16':   '16px',
        '24':   '24px',
        '32':   '32px',
        '48':   '48px',
      },
      fontFamily: {
        sans:    ['var(--font-body)'],
        serif:   ['var(--font-display)'],
        display: ['var(--font-display)'],
        body:    ['var(--font-body)'],
        mono:    ['var(--font-mono)'],
      },
      boxShadow: {
        // Organic colored shadows (never pure black)
        'soft':  '0 4px 20px -2px rgba(93, 112, 82, 0.15)',
        'float': '0 10px 40px -10px rgba(193, 140, 93, 0.20)',
        'lift':  '0 20px 40px -10px rgba(93, 112, 82, 0.15)',
        'clay':  '0 6px 24px -4px rgba(193, 140, 93, 0.25)',
        'deep':  '0 40px 80px -20px rgba(93, 112, 82, 0.20)',
      },
      backgroundImage: {
        'grain': "url(\"data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)' opacity='1'/%3E%3C/svg%3E\")",
      },
      // Extended spacing — only adds large custom values without breaking defaults
      spacing: {
        '120': '120px',
        '160': '160px',
        '240': '240px',
        '280': '280px',
        '320': '320px',
        '360': '360px',
        '380': '380px',
        '400': '400px',
        '480': '480px',
        '540': '540px',
        '600': '600px',
        '640': '640px',
        '700': '700px',
        '800': '800px',
        '900': '900px',
        '1000': '1000px',
        '1240': '1240px',
      },
      fontSize: {
        '10': '10px',
        '11': '11px',
        '12': '12px',
        '13': '13px',
        '14': '14px',
        '15': '15px',
        '16': '16px',
        '17': '17px',
        '18': '18px',
        '20': '20px',
        '22': '22px',
        '24': '24px',
        '28': '28px',
        '32': '32px',
        '36': '36px',
        '42': '42px',
        '48': '48px',
        '52': '52px',
        '54': '54px',
        '56': '56px',
        '64': '64px',
        '68': '68px',
        '72': '72px',
        '80': '80px',
        '82': '82px',
      },
    },
  },
  plugins: [],
};

export default config;
