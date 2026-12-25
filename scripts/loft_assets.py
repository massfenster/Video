"""Bereitet die Katalogbilder (Katalog Stahl DE, S. 21–37) für das Loft-Video auf.

Nutzung:
  mkdir -p /tmp/kat && cd /tmp/kat
  pdfimages -j -p -f 21 -l 37 Katalog_Stahl_DE.pdf img
  python3 scripts/loft_assets.py /tmp/kat        -> public/loft/*.jpg
"""
import sys

from PIL import Image, ImageFilter

SRC = sys.argv[1]
OUT = 'public/loft'

# eingebettete Fotos ohne Textkasten (pdfimages) -> 2,4-fach vergrößert und leicht geschärft
PHOTOS = {
    'hero': 'img-037-066',
    'loft': 'img-033-038',
    'falt': 'img-035-054',
    'slide': 'img-029-024',
    'pivot': 'img-031-032',
    'presto1': 'img-021-000',
    'xs2': 'img-026-016',
}
for name, f in PHOTOS.items():
    im = Image.open(f'{SRC}/{f}.jpg').convert('RGB')
    im = im.resize((round(im.width * 2.4), round(im.height * 2.4)), Image.LANCZOS)
    im = im.filter(ImageFilter.UnsharpMask(radius=2.2, percent=70, threshold=2))
    im.save(f'{OUT}/{name}.jpg', quality=90)

# Griffe (S. 36)
for i, n in enumerate([55, 58, 56, 60, 63, 64]):
    im = Image.open(f'{SRC}/img-036-{n:03d}.jpg').convert('RGB')
    im = im.resize((im.width * 3, im.height * 3), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 60, 2))
    im.save(f'{OUT}/griff{i + 1}.jpg', quality=90)

# Türmuster (S. 33): eingebettete Bilder mit Maske auf Weiß, auf die Tür beschnitten
import glob

for i, (a, b) in enumerate([(39, 40), (41, 42), (43, 44), (45, 46), (47, 48)]):
    im = Image.open(f'{SRC}/img-033-{a:03d}.jpg').convert('RGB')
    mask = Image.open(glob.glob(f'{SRC}/img-033-{b:03d}.*')[0]).convert('L')
    bg = Image.new('RGB', im.size, 'white')
    bg.paste(im, (0, 0), mask)
    bg = bg.crop((72, 6, 192, 250))
    bg = bg.resize((bg.width * 3, bg.height * 3), Image.LANCZOS).filter(ImageFilter.UnsharpMask(2, 60, 2))
    bg.save(f'{OUT}/muster{i + 1}.jpg', quality=92)
print('public/loft geschrieben')
