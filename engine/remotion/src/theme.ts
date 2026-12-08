import { loadFont as loadManrope } from '@remotion/google-fonts/Manrope';
import { loadFont as loadInter } from '@remotion/google-fonts/Inter';
import { loadFont as loadIbmPlexMono } from '@remotion/google-fonts/IBMPlexMono';
import brandConfig from '../../../config/brand.json';

const manrope = loadManrope('normal', {
  weights: ['700', '800'],
  subsets: ['latin'],
});

const inter = loadInter('normal', {
  weights: ['400', '500', '600', '700'],
  subsets: ['latin'],
});

const ibmPlexMono = loadIbmPlexMono('normal', {
  weights: ['400', '500', '600'],
  subsets: ['latin'],
});

export const BRAND = {
  channelName: brandConfig.channel.name,
  tagline: brandConfig.channel.tagline,
  colors: {
    navy: brandConfig.palette.midnightNavy,
    cream: brandConfig.palette.paperCream,
    orange: brandConfig.palette.signalOrange,
    teal: brandConfig.palette.dataTeal,
    slate: brandConfig.palette.mutedSlate,
    border: brandConfig.palette.hairlineBorder,
    ink: brandConfig.palette.inkDark,
    muted: brandConfig.palette.mutedText,
  },
  fonts: {
    display: manrope.fontFamily,
    body: inter.fontFamily,
    mono: ibmPlexMono.fontFamily,
  },
  video: brandConfig.video,
  thumbnail: brandConfig.thumbnail,
} as const;
