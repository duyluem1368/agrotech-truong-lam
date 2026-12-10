from pathlib import Path
import subprocess

from PIL import Image, ImageDraw, ImageEnhance, ImageFilter, ImageFont


ROOT = Path(__file__).resolve().parent
ASSETS = Path('/root/.openclaw/workspace-web-agent/agrotech-truong-lam/assets')
FINAL = Path('/root/.openclaw/workspace/media/final')
FRAMES = ROOT / 'output' / 'outro7_frames'
SCENE = ROOT / 'output' / 'vbee_scene_07_outro7.mp4'
MASTER = FINAL / 'AGROTECH_TRUONG_LAM_OT_VBEE_OUTRO7_MASTER.mp4'
TELEGRAM = FINAL / 'AGROTECH_TRUONG_LAM_OT_VBEE_OUTRO7_TELEGRAM.mp4'

WIDTH, HEIGHT = 1080, 1920
GREEN = (8, 72, 53)
GOLD = (251, 190, 54)
WHITE = (255, 255, 255)
FONT_BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
FONT_REGULAR = '/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf'

PRODUCTS = [
    ('MATSU POWER 12SC', ASSETS / 'matsu-power-12sc-mockup-v1.png'),
    ('SHARKING 25SC', ASSETS / 'sharking-25sc-cutout-v2.png'),
    ('PITAKO USA 18.5SC', ASSETS / 'pitako-usa-18-5sc-cutout-v2.png'),
    ('ROCKY 150SC', ASSETS / 'rocky-150sc-cutout-v4.png'),
    ('CETAMIUSAVB 35WG', ASSETS / 'cetamiusavb-35wg.jpg'),
    ('RHETT 60WG', ASSETS / 'rhett-60wg-mockup-v1.png'),
    ('UNIZEB M-45 80WP', ASSETS / 'unizeb-m45-80wp.jpg'),
]


def font(size, bold=True):
    return ImageFont.truetype(FONT_BOLD if bold else FONT_REGULAR, size)


def cover(image, size):
    ratio = max(size[0] / image.width, size[1] / image.height)
    resized = image.resize((round(image.width * ratio), round(image.height * ratio)), Image.Resampling.LANCZOS)
    left = (resized.width - size[0]) // 2
    top = (resized.height - size[1]) // 2
    return resized.crop((left, top, left + size[0], top + size[1]))


def fit(image, size):
    image.thumbnail(size, Image.Resampling.LANCZOS)
    return image


def background():
    image = Image.open(ASSETS / 'hero-agroscience-v2.png').convert('RGB')
    image = cover(image, (WIDTH, HEIGHT)).filter(ImageFilter.GaussianBlur(7))
    image = ImageEnhance.Brightness(image).enhance(0.58).convert('RGBA')
    overlay = Image.new('RGBA', (WIDTH, HEIGHT), (*GREEN, 115))
    return Image.alpha_composite(image, overlay)


def draw_centered(draw, text, y, text_font, fill=WHITE, stroke=0, stroke_fill=(0, 0, 0)):
    box = draw.textbbox((0, 0), text, font=text_font, stroke_width=stroke)
    x = (WIDTH - (box[2] - box[0])) // 2
    draw.text((x, y), text, font=text_font, fill=fill, stroke_width=stroke, stroke_fill=stroke_fill)


def paste_contain(canvas, image_path, box, white_back=False):
    x, y, w, h = box
    if white_back:
        panel = Image.new('RGBA', (w, h), (255, 255, 255, 238))
        mask = Image.new('L', (w, h), 0)
        ImageDraw.Draw(mask).rounded_rectangle((0, 0, w, h), radius=34, fill=255)
        canvas.alpha_composite(Image.composite(panel, Image.new('RGBA', (w, h)), mask), (x, y))
    product = Image.open(image_path).convert('RGBA')
    product = fit(product, (w - 38, h - 38))
    px = x + (w - product.width) // 2
    py = y + (h - product.height) // 2
    canvas.alpha_composite(product, (px, py))


def product_frame(index, name, image_path):
    canvas = background()
    draw = ImageDraw.Draw(canvas)
    logo = Image.open(ASSETS / 'logo-agrotech-truong-lam-transparent-v2.png').convert('RGBA')
    logo = fit(logo, (430, 245))
    canvas.alpha_composite(logo, ((WIDTH - logo.width) // 2, 55))

    draw.rounded_rectangle((88, 300, 992, 1455), radius=52, fill=(255, 255, 255, 234), outline=GOLD, width=6)
    paste_contain(canvas, image_path, (125, 340, 830, 1060), white_back=image_path.suffix.lower() in {'.jpg', '.jpeg'})
    draw_centered(draw, f'{index:02d} / 07', 1480, font(38), fill=GOLD, stroke=2, stroke_fill=GREEN)
    draw_centered(draw, name, 1545, font(56), fill=WHITE, stroke=3, stroke_fill=GREEN)
    draw_centered(draw, 'GIẢI PHÁP BẢO VỆ MÙA ỚT', 1635, font(32), fill=(229, 247, 237), stroke=2, stroke_fill=GREEN)
    draw.rounded_rectangle((250, 1730, 830, 1804), radius=34, fill=GOLD)
    draw_centered(draw, 'AGROTECH TRƯỜNG LÂM', 1744, font(30), fill=GREEN)
    return canvas


def group_frame():
    canvas = background()
    draw = ImageDraw.Draw(canvas)
    draw_centered(draw, 'BỘ 7 GIẢI PHÁP', 80, font(65), fill=GOLD, stroke=3, stroke_fill=GREEN)
    draw_centered(draw, 'BẢO VỆ MÙA ỚT', 165, font(57), fill=WHITE, stroke=3, stroke_fill=GREEN)

    cards = []
    for col in range(4):
        cards.append((40 + col * 260, 310, 220, 570))
    for col in range(3):
        cards.append((170 + col * 260, 960, 220, 570))

    for (name, image_path), (x, y, w, h) in zip(PRODUCTS, cards):
        draw.rounded_rectangle((x, y, x + w, y + h), radius=28, fill=(255, 255, 255, 235), outline=GOLD, width=4)
        paste_contain(canvas, image_path, (x + 12, y + 18, w - 24, h - 145), white_back=image_path.suffix.lower() in {'.jpg', '.jpeg'})
        line_font = font(18)
        max_text_width = w - 26
        lines = []
        current = ''
        for word in name.split():
            candidate = f'{current} {word}'.strip()
            candidate_width = draw.textbbox((0, 0), candidate, font=line_font)[2]
            if current and candidate_width > max_text_width:
                lines.append(current)
                current = word
            else:
                current = candidate
        if current:
            lines.append(current)
        start_y = y + h - 118
        for line_index, line in enumerate(lines[:3]):
            box = draw.textbbox((0, 0), line, font=line_font)
            draw.text((x + (w - (box[2] - box[0])) // 2, start_y + line_index * 27), line, font=line_font, fill=GREEN)

    draw.rounded_rectangle((130, 1625, 950, 1740), radius=46, fill=GOLD)
    draw_centered(draw, 'ĐỒNG HÀNH CÙNG NHÀ NÔNG VIỆT', 1657, font(32), fill=GREEN)
    return canvas


def logo_frame():
    canvas = background()
    draw = ImageDraw.Draw(canvas)
    draw.rounded_rectangle((70, 135, 1010, 1750), radius=62, fill=(255, 255, 255, 236), outline=GOLD, width=7)
    logo = Image.open(ASSETS / 'logo-agrotech-truong-lam-transparent-v2.png').convert('RGBA')
    logo = fit(logo, (820, 590))
    canvas.alpha_composite(logo, ((WIDTH - logo.width) // 2, 260))
    draw_centered(draw, 'AGROTECH TRƯỜNG LÂM', 920, font(61), fill=GREEN)
    draw_centered(draw, 'CÙNG NHÀ NÔNG CHO MÙA ỚT BỘI THU', 1025, font(31), fill=(73, 106, 77))
    draw.rounded_rectangle((145, 1135, 935, 1262), radius=44, fill=GREEN)
    draw_centered(draw, 'HOTLINE: 0388 051 282', 1170, font(43), fill=WHITE)
    draw.rounded_rectangle((145, 1300, 935, 1427), radius=44, fill=GOLD)
    draw_centered(draw, 'agrotechtruonglam.com.vn', 1336, font(38), fill=GREEN)
    draw_centered(draw, 'UY TÍN • HIỆU QUẢ • ĐỒNG HÀNH', 1535, font(33), fill=GREEN)
    return canvas


def render_frames():
    FRAMES.mkdir(parents=True, exist_ok=True)
    for index, (name, image_path) in enumerate(PRODUCTS, start=1):
        product_frame(index, name, image_path).convert('RGB').save(FRAMES / f'product_{index:02d}.jpg', quality=94)
    group_frame().convert('RGB').save(FRAMES / 'group.jpg', quality=94)
    logo_frame().convert('RGB').save(FRAMES / 'logo.jpg', quality=94)


def render_scene():
    durations = [1.0] * 7 + [3.40, 4.09]
    frame_paths = [FRAMES / f'product_{i:02d}.jpg' for i in range(1, 8)] + [FRAMES / 'group.jpg', FRAMES / 'logo.jpg']
    command = ['ffmpeg', '-y']
    for frame_path, duration in zip(frame_paths, durations):
        command += ['-loop', '1', '-t', str(duration), '-i', str(frame_path)]
    command += ['-i', str(ROOT / 'audio' / 'scene_07.mp3')]

    filters = []
    for index, duration in enumerate(durations):
        fade_out = max(0, duration - 0.16)
        filters.append(
            f'[{index}:v]scale={WIDTH}:{HEIGHT},fps=24,format=yuv420p,'
            f'fade=t=in:st=0:d=0.12,fade=t=out:st={fade_out}:d=0.12[v{index}]'
        )
    filters.append(''.join(f'[v{i}]' for i in range(len(durations))) + f'concat=n={len(durations)}:v=1:a=0[vout]')
    filters.append(f'[9:a]apad=pad_dur=0.6,atrim=0:14.49[aout]')
    command += [
        '-filter_complex', ';'.join(filters),
        '-map', '[vout]', '-map', '[aout]',
        '-c:v', 'libx264', '-preset', 'fast', '-crf', '21',
        '-c:a', 'aac', '-b:a', '128k',
        '-pix_fmt', 'yuv420p', '-r', '24', '-t', '14.49',
        '-movflags', '+faststart', str(SCENE),
    ]
    subprocess.run(command, check=True)


def build_final():
    FINAL.mkdir(parents=True, exist_ok=True)
    concat_file = ROOT / 'output' / 'outro7_concat.txt'
    lines = [f"file '{ROOT / 'output' / f'vbee_scene_{index:02d}.mp4'}'" for index in range(1, 7)]
    lines.append(f"file '{SCENE}'")
    concat_file.write_text('\n'.join(lines) + '\n')

    subprocess.run([
        'ffmpeg', '-y', '-f', 'concat', '-safe', '0', '-i', str(concat_file),
        '-c:v', 'libx264', '-preset', 'fast', '-crf', '22',
        '-c:a', 'aac', '-b:a', '128k', '-pix_fmt', 'yuv420p',
        '-movflags', '+faststart', str(MASTER),
    ], check=True)
    subprocess.run([
        'ffmpeg', '-y', '-i', str(MASTER),
        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '28',
        '-maxrate', '1400k', '-bufsize', '2800k',
        '-c:a', 'aac', '-b:a', '96k', '-pix_fmt', 'yuv420p',
        '-movflags', '+faststart', str(TELEGRAM),
    ], check=True)


if __name__ == '__main__':
    render_frames()
    render_scene()
    build_final()
    print(TELEGRAM)
