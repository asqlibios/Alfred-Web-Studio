"""Build original, illustrative swatches. Requires Pillow and NumPy."""
from pathlib import Path

import numpy as np
from PIL import Image, ImageColor, ImageFilter

SIZE = 960
BASE = Path(__file__).parent / "public" / "assets" / "materials"
BASE.mkdir(parents=True, exist_ok=True)
y, x = np.mgrid[0:1:complex(SIZE), 0:1:complex(SIZE)]


def stone(name, seed, base_hex, vein_hex, strength, grain=False):
    rng = np.random.default_rng(seed)

    def noise(resolution):
        cells = (rng.random((resolution, resolution)) * 255).astype(np.uint8)
        image = Image.fromarray(cells).resize((SIZE, SIZE), Image.Resampling.BICUBIC)
        return np.asarray(image).astype(np.float32) / 255 - 0.5

    clouds = noise(5)
    medium = noise(13)
    fine = noise(42)
    grit = rng.normal(0, 1, x.shape)
    base = np.array(ImageColor.getrgb(base_hex))
    vein = np.array(ImageColor.getrgb(vein_hex))
    tone = 1 + clouds * 0.20 + medium * 0.085 + fine * 0.042 + grit * 0.012
    if grain:
        mineral = np.clip((noise(220) + grit * 0.13 - 0.14) * 1.55, 0, 0.54)
    else:
        flow = x * 0.88 - y * 0.55 + 0.064 * np.sin(y * 6 + x * 3) + clouds * 0.15 + medium * 0.056 + fine * 0.019
        seam = abs(np.sin((flow + 0.03) * 14))
        branch = abs(np.sin((flow + 0.052 + 0.028 * np.sin(8 * y)) * 17))
        mineral = (
            np.exp(-seam * 1.7) * 0.22
            + np.exp(-seam * 14) * (0.56 + clouds * 0.4)
            + np.exp(-branch * 23) * np.clip(0.16 + medium, 0, 0.75)
        ) * strength
    colors = (base[None, None, :] * tone[:, :, None]) * (1 - mineral[:, :, None]) + vein[None, None, :] * mineral[:, :, None]
    image = Image.fromarray(np.clip(colors, 0, 255).astype(np.uint8))
    image.save(BASE / f"{name}.webp", quality=88, method=6)
    for width in (144, 480):
        sample = image.resize((width, width), Image.Resampling.LANCZOS)
        sample.save(BASE / f"{name}-{width}.webp", quality=80, method=6)


stone("ivory-vein", 28, "#ede2d0", "#655443", 0.95)
stone("noir-vein", 4, "#343435", "#c7a983", 0.72)
stone("sand-grain", 83, "#bfa788", "#614939", 0.70, grain=True)
stone("pearl-grain", 102, "#ddded7", "#6b6d69", 0.65, grain=True)
stone("greige-flow", 61, "#b7ad9f", "#69665c", 0.76)
stone("white-flow", 12, "#efeee8", "#777b81", 0.65)

private = Path(__file__).parent / "public" / "private"
if (private / "logo.webp").is_file():
    # The published white wordmark sits at the top center of this photograph.
    original = Image.open(private / "logo.webp").convert("RGB")
    width, height = original.size
    mark = original.crop((int(width * .383), int(height * .04), int(width * .617), int(height * .137)))
    luminance = np.asarray(mark.convert("L"), dtype=np.float32)
    alpha = Image.fromarray(np.clip((luminance - 157) * 3.15, 0, 255).astype(np.uint8)).filter(ImageFilter.GaussianBlur(0.28))
    logo = Image.new("RGBA", mark.size, (246, 242, 234, 255))
    logo.putalpha(alpha)
    logo.save(private / "wordmark.png")
