from pathlib import Path
from PIL import Image

root = Path(__file__).resolve().parent
thumbs = root / 'previews'
thumbs.mkdir(exist_ok=True)
for path in (root / 'assets').glob('*.webp'):
    banner = path.stem in {'quarry', 'night', 'mine'}
    with Image.open(path) as image:
        if banner:
            image.thumbnail((400, 200) if path.stem == 'quarry' else (160, 96), Image.Resampling.LANCZOS)
        else:
            image.thumbnail((160, 132), Image.Resampling.LANCZOS)
            if image.mode == 'RGBA':
                image.putalpha(image.getchannel('A').point(lambda value: round(value / 85) * 85))
        image.save(thumbs / path.name, quality=36 if banner else 45, method=6)
