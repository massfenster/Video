import React from 'react';
import {AbsoluteFill, Audio, Easing, Img, interpolate, staticFile, useCurrentFrame, useVideoConfig} from 'remotion';
import {BRAND, Lang} from './config';

// Loft-Stahltüren: Werbevideo 9:16 aus den Katalogbildern (Katalog Stahl DE, S. 21–37).
// Alle Produktangaben stammen aus dem Katalog; nichts ist dazuerfunden.

export const LOFT_DURATION_S = 46;

const C = {
  bg: '#111315',
  text: '#f5f2ec',
  brass: '#e0b072', // warmer Akzent, passend zu Holz/Ziegel in den Bildern
  line: 'rgba(245,242,236,0.28)',
};
const FONT = 'Inter, system-ui, sans-serif';
const REG = 500;
const BOLD = 700;
const M = 72; // Seitenrand
const SAFE_BOTTOM = 370; // Reels/TikTok-Bedienelemente
const clamp = {extrapolateLeft: 'clamp', extrapolateRight: 'clamp'} as const;
const ease = Easing.out(Easing.cubic);
const XF = 0.5; // Überblendung zwischen Szenen

// Szenenstart in Sekunden (scripts/loft_sfx.py und scripts/loft_voice.py spiegeln diese Werte)
export const LT = {hook: 0, loft: 4, falt: 12, slide: 18, pivot: 24, presto: 30, griffe: 36.5, cta: 40, end: LOFT_DURATION_S};

type Sys = {name: string; kind: string; bullets: string[]};
type Txt = {
  kicker: string;
  hook: string;
  loft: Sys;
  muster: string;
  falt: Sys;
  slide: Sys;
  pivot: Sys;
  presto: Sys;
  griffeTitle: string;
  griffeSub: string;
  ctaTitle: string;
  ctaSub: string;
  ctaButton: string;
  region: string;
  note: string;
};

export const LOFT_TEXT: Record<Lang, Txt> = {
  de: {
    kicker: 'STAHL-LOFT-TÜREN NACH MASS',
    hook: 'Mehr Licht.\nMehr Raum.\nMehr Loft.',
    loft: {
      name: 'LOFT',
      kind: 'Türsystem',
      bullets: ['Ultradünne Profile – ab 20 mm sichtbar', 'Ein- und zweiflügelig oder als feste Glaswand', 'Sprossen und RAL-Farbe nach Wunsch'],
    },
    muster: 'Türmuster – jedes Design ist möglich',
    falt: {
      name: 'LOFT',
      kind: 'Falttürsystem',
      bullets: ['Bis zu 6 Flügel auf einer Schiene', 'Verglasung 6 oder 8 mm', 'Aufgeklebte Sprossen, 20 mm breit'],
    },
    slide: {
      name: 'NORM SLIDE',
      kind: 'Schiebetürsystem',
      bullets: ['Montage an Wand oder Decke', 'Sanftes Schließen, verborgene Laufschiene', '1 oder 2 Flügel · bis 120 kg'],
    },
    pivot: {
      name: 'NORM PIVOT',
      kind: 'Pendeltür',
      bullets: ['Bis 2000 × 2600 mm, bis 100 kg', 'Selbstschließend, in offener Position feststellbar', 'Jede Farbe der RAL-Palette'],
    },
    presto: {
      name: 'PRESTO · PRESTO XS',
      kind: 'Tür- und Trennwandsystem',
      bullets: ['Feuerverzinkter Stahl, pulverbeschichtet', 'Geschweißt, geschliffen und poliert', 'Presto XS: sichtbare Profilbreite ab 23 mm'],
    },
    griffeTitle: 'Der passende Griff',
    griffeSub: 'Lucy · Focus · geschweißter Griff',
    ctaTitle: 'Deine Loft-Tür\nnach Maß',
    ctaSub: 'Kostenloses Aufmaß & Angebot',
    ctaButton: 'Jetzt Nachricht schreiben',
    region: 'In ganz NRW',
    note: 'Systeme für den Innenbereich. Technische Angaben und Bilder laut Herstellerkatalog; die gezeigten Muster sind Beispiele.',
  },
  tr: {
    kicker: 'ÖLÇÜYE ÖZEL ÇELİK LOFT KAPILAR',
    hook: 'Daha çok ışık.\nDaha çok alan.\nDaha çok loft.',
    loft: {
      name: 'LOFT',
      kind: 'Kapı sistemi',
      bullets: ['Ultra ince profiller – görünen genişlik 20 mm’den', 'Tek veya çift kanat ya da sabit cam duvar', 'Çıtalar ve RAL rengi isteğe göre'],
    },
    muster: 'Kapı modelleri – her tasarım mümkün',
    falt: {
      name: 'LOFT',
      kind: 'Katlanır kapı sistemi',
      bullets: ['Tek rayda 6 kanada kadar', '6 veya 8 mm cam', 'Yapıştırma çıtalar, 20 mm genişlik'],
    },
    slide: {
      name: 'NORM SLIDE',
      kind: 'Sürgülü kapı sistemi',
      bullets: ['Duvara veya tavana montaj', 'Yumuşak kapanış, gizli ray', '1 veya 2 kanat · 120 kg’a kadar'],
    },
    pivot: {
      name: 'NORM PIVOT',
      kind: 'Çift yöne açılan kapı',
      bullets: ['2000 × 2600 mm’ye, 100 kg’a kadar', 'Kendiliğinden kapanır, açık konumda sabitlenir', 'RAL paletinden her renk'],
    },
    presto: {
      name: 'PRESTO · PRESTO XS',
      kind: 'Kapı ve bölme sistemi',
      bullets: ['Sıcak daldırma galvanizli çelik, toz boyalı', 'Kaynaklı, taşlanmış ve parlatılmış birleşimler', 'Presto XS: görünen profil genişliği 23 mm’den'],
    },
    griffeTitle: 'Uygun kapı kolu',
    griffeSub: 'Lucy · Focus · kaynaklı kol',
    ctaTitle: 'Ölçüye özel\nloft kapın',
    ctaSub: 'Ücretsiz ölçüm ve teklif',
    ctaButton: 'Hemen mesaj yaz',
    region: 'Tüm NRW’de',
    note: 'İç mekân sistemleri. Teknik bilgiler ve görseller üretici kataloğundandır; gösterilen modeller örnektir.',
  },
};

const sceneOpacity = (s: number, from: number, to: number) =>
  interpolate(s, [from - XF / 2, from + XF / 2, to - XF / 2, to + XF / 2], [0, 1, 1, 0], clamp);

// Foto mit langsamer Kamerafahrt (Ken Burns)
const Photo: React.FC<{
  src: string;
  p: number; // 0..1 Fortschritt der Szene
  focus?: [number, number]; // Bildausschnitt in %
  zoom?: [number, number];
  pan?: [number, number]; // px
  style?: React.CSSProperties;
}> = ({src, p, focus = [50, 50], zoom = [1.02, 1.12], pan = [0, 0], style}) => (
  <Img
    src={staticFile(`loft/${src}.jpg`)}
    style={{
      position: 'absolute',
      inset: 0,
      width: '100%',
      height: '100%',
      objectFit: 'cover',
      objectPosition: `${focus[0]}% ${focus[1]}%`,
      transform: `translate(${pan[0] * p}px, ${pan[1] * p}px) scale(${zoom[0] + (zoom[1] - zoom[0]) * p})`,
      ...style,
    }}
  />
);

const rise = (s: number, at: number, d = 0.55) => {
  const k = interpolate(s, [at, at + d], [0, 1], {...clamp, easing: ease});
  return {opacity: k, transform: `translateY(${(1 - k) * 36}px)`};
};

// Titel + drei Punkte, unten im sicheren Bereich
const SysText: React.FC<{sys: Sys; nr: number; s: number; from: number; bottom?: number}> = ({sys, nr, s, from, bottom = SAFE_BOTTOM}) => (
  <div style={{position: 'absolute', left: M, right: M, bottom}}>
    <div style={{...rise(s, from + 0.25), display: 'flex', alignItems: 'center', gap: 18}}>
      <span style={{fontSize: 30, fontWeight: BOLD, color: C.brass, letterSpacing: 3}}>{`0${nr} / 05`}</span>
      <span style={{flex: 1, height: 2, background: C.line}} />
    </div>
    <div style={{...rise(s, from + 0.35), marginTop: 14, fontSize: sys.name.length > 12 ? 74 : 104, fontWeight: BOLD, letterSpacing: -2, lineHeight: 1.02}}>
      {sys.name}
    </div>
    <div style={{...rise(s, from + 0.45), fontSize: 42, fontWeight: REG, color: C.brass, marginTop: 6}}>{sys.kind}</div>
    <div style={{marginTop: 30, display: 'flex', flexDirection: 'column', gap: 18}}>
      {sys.bullets.map((b, i) => (
        <div key={b} style={{...rise(s, from + 1.0 + i * 0.75), display: 'flex', gap: 20, alignItems: 'flex-start'}}>
          <span style={{width: 26, height: 4, background: C.brass, marginTop: 23, flexShrink: 0}} />
          <span style={{fontSize: 39, fontWeight: REG, lineHeight: 1.28}}>{b}</span>
        </div>
      ))}
    </div>
  </div>
);

const Shade: React.FC<{from?: number}> = ({from = 38}) => (
  <AbsoluteFill
    style={{
      background: `linear-gradient(180deg, rgba(17,19,21,0.55) 0%, rgba(17,19,21,0) 16%, rgba(17,19,21,0) ${from}%, rgba(17,19,21,0.86) ${from + 20}%, rgba(17,19,21,0.96) 100%)`,
    }}
  />
);

// Foto oben (fast unbeschnitten), läuft unten weich in den dunklen Textbereich aus
const PHOTO_H = 1250;
const TopShade: React.FC = () => (
  <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(17,19,21,0.5) 0%, rgba(17,19,21,0) 16%, rgba(17,19,21,0) 70%, rgba(17,19,21,0.8) 90%, #111315 100%)'}} />
);

const Logo: React.FC<{width: number}> = ({width}) => (
  <div style={{background: '#ffffff', borderRadius: 18, padding: '10px 16px 7px', display: 'inline-block'}}>
    <Img src={staticFile('logo.png')} style={{width, display: 'block'}} />
  </div>
);

export type LoftAdProps = {lang: Lang; voice: boolean};

export const LoftAd: React.FC<LoftAdProps> = ({lang, voice}) => {
  const frame = useCurrentFrame();
  const {fps} = useVideoConfig();
  const s = frame / fps;
  const tx = LOFT_TEXT[lang];
  const prog = (from: number, to: number) => interpolate(s, [from - XF, to + XF], [0, 1], clamp);
  const vis = (from: number, to: number) => s >= from - XF && s <= to + XF;

  // einfache Vollbild-Szene: Foto + Text
  const full = (key: 'falt' | 'slide' | 'pivot', nr: number, from: number, to: number, focus: [number, number], pan: [number, number]) =>
    vis(from, to) && (
      <AbsoluteFill style={{opacity: sceneOpacity(s, from, to)}}>
        <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: PHOTO_H, overflow: 'hidden'}}>
          <Photo src={key} p={prog(from, to)} focus={focus} pan={pan} zoom={[1.0, 1.09]} />
          <TopShade />
        </div>
        <SysText sys={tx[key]} nr={nr} s={s} from={from} />
      </AbsoluteFill>
    );

  const musterIn = LT.loft + 3.8;
  const prestoSwap = LT.presto + 3.3;

  return (
    <AbsoluteFill style={{backgroundColor: C.bg, fontFamily: FONT, color: C.text}}>
      <Audio src={staticFile('audio/loft_bed.wav')} volume={voice ? 0.42 : 0.9} />
      {voice && <Audio src={staticFile(`audio/vo_loft_${lang}.mp3`)} />}

      {/* 0 · Hook */}
      {vis(LT.hook, LT.loft) && (
        <AbsoluteFill style={{opacity: interpolate(s, [0, 0.4, LT.loft - XF / 2, LT.loft + XF / 2], [0, 1, 1, 0], clamp)}}>
          <Photo src="hero" p={prog(LT.hook, LT.loft)} focus={[62, 50]} zoom={[1.16, 1.02]} />
          <Shade from={40} />
          <div style={{position: 'absolute', left: M, right: M, bottom: SAFE_BOTTOM + 20}}>
            <div style={{...rise(s, 0.3), fontSize: 31, fontWeight: BOLD, letterSpacing: 5, color: C.brass}}>{tx.kicker}</div>
            {tx.hook.split('\n').map((l, i) => (
              <div key={l} style={{...rise(s, 0.55 + i * 0.5), fontSize: lang === 'de' ? 118 : 96, fontWeight: BOLD, letterSpacing: -3, lineHeight: 1.06, marginTop: i ? 0 : 18}}>
                {l}
              </div>
            ))}
          </div>
        </AbsoluteFill>
      )}

      {/* 1 · LOFT Türsystem: Querformat-Foto oben, Text unten, danach Türmuster */}
      {vis(LT.loft, LT.falt) && (
        <AbsoluteFill style={{opacity: sceneOpacity(s, LT.loft, LT.falt)}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: 1100, overflow: 'hidden'}}>
            <Photo src="loft" p={prog(LT.loft, LT.falt)} focus={[66, 50]} zoom={[1.0, 1.1]} pan={[-30, 0]} />
            <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(17,19,21,0.5) 0%, rgba(17,19,21,0) 18%, rgba(17,19,21,0) 78%, #111315 100%)'}} />
          </div>
          {/* Türmuster-Karte */}
          <div
            style={{
              ...rise(s, musterIn, 0.7),
              position: 'absolute',
              left: M - 16,
              right: M - 16,
              top: 590,
              background: '#ffffff',
              borderRadius: 22,
              padding: '26px 22px 22px',
              boxShadow: '0 24px 60px rgba(0,0,0,0.45)',
            }}
          >
            <div style={{display: 'flex', justifyContent: 'space-between'}}>
              {[1, 2, 3, 4, 5].map((n, i) => (
                <Img key={n} src={staticFile(`loft/muster${n}.jpg`)} style={{...rise(s, musterIn + 0.25 + i * 0.14), width: 172, display: 'block'}} />
              ))}
            </div>
            <div style={{textAlign: 'center', color: '#1b1d20', fontSize: 30, fontWeight: REG, marginTop: 12}}>{tx.muster}</div>
          </div>
          <SysText sys={tx.loft} nr={1} s={s} from={LT.loft} />
        </AbsoluteFill>
      )}

      {full('falt', 2, LT.falt, LT.slide, [50, 50], [0, -30])}
      {full('slide', 3, LT.slide, LT.pivot, [62, 50], [40, 0])}
      {full('pivot', 4, LT.pivot, LT.presto, [55, 50], [0, -24])}

      {/* 5 · PRESTO / PRESTO XS: zwei Fotos */}
      {vis(LT.presto, LT.griffe) && (
        <AbsoluteFill style={{opacity: sceneOpacity(s, LT.presto, LT.griffe)}}>
          <div style={{position: 'absolute', left: 0, right: 0, top: 0, height: PHOTO_H, overflow: 'hidden'}}>
            <Photo src="presto1" p={prog(LT.presto, prestoSwap)} focus={[80, 50]} zoom={[1.0, 1.08]} pan={[-30, 0]} />
            <AbsoluteFill style={{opacity: interpolate(s, [prestoSwap - 0.3, prestoSwap + 0.3], [0, 1], clamp)}}>
              <Photo src="xs2" p={prog(prestoSwap, LT.griffe)} focus={[80, 50]} zoom={[1.08, 1.0]} />
            </AbsoluteFill>
            <TopShade />
          </div>
          <SysText sys={tx.presto} nr={5} s={s} from={LT.presto} />
        </AbsoluteFill>
      )}

      {/* 6 · Griffe */}
      {vis(LT.griffe, LT.cta) && (
        <AbsoluteFill style={{opacity: sceneOpacity(s, LT.griffe, LT.cta), backgroundColor: C.bg}}>
          <div style={{position: 'absolute', top: 300, left: M, right: M}}>
            <div style={{...rise(s, LT.griffe + 0.2), fontSize: 82, fontWeight: BOLD, letterSpacing: -2}}>{tx.griffeTitle}</div>
            <div style={{...rise(s, LT.griffe + 0.35), fontSize: 40, fontWeight: REG, color: C.brass, marginTop: 8}}>{tx.griffeSub}</div>
          </div>
          <div style={{position: 'absolute', top: 550, left: M, right: M, display: 'flex', flexWrap: 'wrap', gap: 24}}>
            {[1, 2, 3, 4, 5, 6].map((n, i) => (
              <div key={n} style={{...rise(s, LT.griffe + 0.45 + i * 0.13), width: 296, height: 424, borderRadius: 18, overflow: 'hidden'}}>
                <Img
                  src={staticFile(`loft/griff${n}.jpg`)}
                  style={{width: '100%', height: '100%', objectFit: 'cover', transform: `scale(${1.04 + 0.06 * prog(LT.griffe, LT.cta)})`}}
                />
              </div>
            ))}
          </div>
        </AbsoluteFill>
      )}

      {/* 7 · Call-to-Action */}
      {vis(LT.cta, LT.end) && (
        <AbsoluteFill style={{opacity: interpolate(s, [LT.cta - XF / 2, LT.cta + XF / 2, LT.end - 0.4, LT.end], [0, 1, 1, 0], clamp)}}>
          <Photo src="hero" p={prog(LT.cta, LT.end)} focus={[62, 50]} style={{filter: 'blur(5px) brightness(0.5)'}} />
          <AbsoluteFill style={{background: 'linear-gradient(180deg, rgba(17,19,21,0.6) 0%, rgba(17,19,21,0.45) 40%, rgba(17,19,21,0.9) 100%)'}} />
          <div style={{position: 'absolute', left: M, right: M, top: 330, textAlign: 'center'}}>
            <div style={rise(s, LT.cta + 0.25)}>
              <Logo width={430} />
            </div>
            <div style={{...rise(s, LT.cta + 0.5), fontSize: 102, fontWeight: BOLD, letterSpacing: -3, lineHeight: 1.06, marginTop: 70, whiteSpace: 'pre-line'}}>{tx.ctaTitle}</div>
            <div style={{...rise(s, LT.cta + 0.8), fontSize: 46, fontWeight: REG, color: C.brass, marginTop: 28}}>{tx.ctaSub}</div>
            <div
              style={{
                ...rise(s, LT.cta + 1.2),
                marginTop: 64,
                background: BRAND.blue,
                color: '#0b1a26',
                fontSize: 46,
                fontWeight: BOLD,
                padding: '30px 20px',
                borderRadius: 999,
              }}
            >
              {tx.ctaButton}
            </div>
            <div style={{...rise(s, LT.cta + 1.6), fontSize: 44, fontWeight: BOLD, marginTop: 52}}>{BRAND.phone}</div>
            <div style={{...rise(s, LT.cta + 1.75), fontSize: 36, fontWeight: REG, marginTop: 10, opacity: 0.9}}>
              {BRAND.handle} · {tx.region}
            </div>
            <div style={{...rise(s, LT.cta + 2.1), fontSize: 23, fontWeight: REG, lineHeight: 1.35, marginTop: 44, color: 'rgba(245,242,236,0.72)'}}>{tx.note}</div>
          </div>
        </AbsoluteFill>
      )}

      {/* Logo klein oben links, außer im Abspann */}
      <div style={{position: 'absolute', top: 150, left: M, opacity: interpolate(s, [0.3, 0.8, LT.cta - 0.3, LT.cta], [0, 1, 1, 0], clamp)}}>
        <Logo width={170} />
      </div>
    </AbsoluteFill>
  );
};
