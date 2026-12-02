// Logotip ustanove (izvucen iz Logo/logotip.psd). Isti znak se koristi u
// zaglavlju, podnozju i na uvodnom ekranu, pa se menja samo na jednom mestu.
// Uz `caption` ispod znaka stoji natpis (zaglavlje i podnozje); uvodni ekran
// ga ne prosledjuje, pa tamo stoji samo znak.

import Box from '@mui/material/Box';
import Typography from '@mui/material/Typography';
import type { SxProps, Theme } from '@mui/material/styles';
import logo from '../assets/logo-mazza.png';
import { BRAND } from '../theme';

interface LogoProps {
  /** Visina logotipa; prihvata i responzivnu vrednost, npr. { xs: 40, md: 56 }. */
  height?: number | Record<string, number>;
  alt: string;
  /** Natpis ispod znaka; bez njega se prikazuje samo slika. */
  caption?: string;
  sx?: SxProps<Theme>;
}

export default function Logo({ height = 56, alt, caption, sx }: LogoProps) {
  if (!caption) {
    return (
      <Box
        component="img"
        src={logo}
        alt={alt}
        sx={{ height, width: 'auto', display: 'block', flexShrink: 0, ...sx }}
      />
    );
  }

  return (
    <Box
      sx={{
        display: 'inline-flex',
        flexDirection: 'column',
        alignItems: 'center',
        flexShrink: 0,
        ...sx,
      }}
    >
      <Box component="img" src={logo} alt={alt} sx={{ height, width: 'auto', display: 'block' }} />
      <Typography
        component="span"
        aria-hidden
        sx={{
          mt: 0.5,
          fontSize: { xs: '0.78rem', md: '0.9rem' },
          fontWeight: 700,
          lineHeight: 1.1,
          letterSpacing: '0.02em',
          whiteSpace: 'nowrap',
          textDecoration: 'none',
          color: BRAND.orangeDark,
        }}
      >
        {caption}
      </Typography>
    </Box>
  );
}
