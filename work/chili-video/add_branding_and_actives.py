from pathlib import Path
import subprocess

from PIL import Image, ImageDraw, ImageFont


ROOT = Path(__file__).resolve().parent
ASSETS = Path('/root/.openclaw/workspace-web-agent/agrotech-truong-lam/assets')
FINAL = Path('/root/.openclaw/workspace/media/final')
OVERLAYS = ROOT / 'output' / 'branding_overlays'
SOURCE = FINAL / 'AGROTECH_TRUONG_LAM_OT_VBEE_OUTRO7_MASTER.mp4'
OUTPUT = FINAL / 'AGROTECH_TRUONG_LAM_BAN_LOGO_HOAT_CHAT_V3.mp4'

WIDTH, HEIGHT = 1080, 1920
GREEN = (8, 74, 54)
GOLD = (249, 188, 48)
WHITE = (255, 255, 255)
FONT_BOLD = '/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'

CARDS = [
    ('MATSU POWER 12SC', 'CHLORFENAPYR 9.5% + LUFENURON 2.5%', 9.2, 17.8, 1450),
    ('SHARKING 25SC', 'CHLORANTRANILIPROLE 15% + CHLORFENAPYR 10%', 21.7, 25.5, 790),
    ('PITAKO USA 18.5SC', 'CHLORANTRANILIPROLE 18.5% W/W', 25.5, 29.8, 790),
    ('ROCKY 150SC', 'BIFENTHRIN 50G/L + FLONICAMID 100G/L', 34.5, 38.7, 560),
    ('CETAMIUSAVB 35WG', 'ACETAMIPRID 15% + FLONICAMID 20%', 38.7, 42.9, 560),
    ('RHETT 60WG', 'METIRAM 55% + PYRACLOSTROBIN 5%', 47.0, 51.4, 720),
    ('UNIZEB M-45 80WP', 'MANCOZEB 80% W/W', 51.4, 55.9, 720),
]


def font(size):
    return ImageFont.truetype(FONT_BOLD, size)


def crop_alpha(image):
    bbox = image.getbbox()
    return image.crop(bbox) if bbox else image


def fit_font(draw, text, maximum_width, start_size, minimum_size=22):
    size = start_size
    while size > minimum_size:
        text_font = font(size)
        if draw.textbbox((0, 0), text, font=text_font)[2] <= maximum_width:
            return text_font
        size -= 2
    return font(minimum_size)


def make_logo():
    canvas = Image.new('RGBA', (180, 105), (0, 0, 0, 0))
    draw = ImageDraw.Draw(canvas)
    draw.rounded_rectangle((0, 0, 179, 104), radius=22, fill=(255, 255, 255, 220), outline=GOLD + (240,), width=4)
    logo = crop_alpha(Image.open(ASSETS / 'logo-agrotech-truong-lam-transparent-v2.png').convert('RGBA'))
    logo.thumbnail((156, 84), Image.Resampling.LANCZOS)
    canvas.alpha_composite(logo, ((180 - logo.width) // 2, (105 - logo.height) // 2))
    canvas.save(OVERLAYS / 'logo-watermark.png')


def make_footer():
    canvas = Image.new('RGBA', (WIDTH, 150), GREEN + (232,))
    draw = ImageDraw.Draw(canvas)
    draw.rectangle((0, 0, WIDTH, 5), fill=GOLD + (255,))
    footer_text = 'HOTLINE 0388 051 282   •   agrotechtruonglam.com.vn'
    footer_font = fit_font(draw, footer_text, WIDTH - 80, 34, 26)
    box = draw.textbbox((0, 0), footer_text, font=footer_font)
    draw.text(((WIDTH - (box[2] - box[0])) // 2, 51), footer_text, font=footer_font, fill=WHITE)
    canvas.save(OVERLAYS / 'footer.png')


def make_card(index, name, active):
    card_width, card_height = 980, 240
    canvas = Image.new('RGBA', (card_width, card_height), (0, 0, 0, 0))
    draw = ImageDraw.Draw(canvas)
    draw.rounded_rectangle(
        (0, 0, card_width - 1, card_height - 1),
        radius=40,
        fill=GREEN + (224,),
        outline=GOLD + (255,),
        width=6,
    )
    draw.rounded_rectangle((26, 26, 118, 90), radius=25, fill=GOLD + (255,))
    badge_font = font(27)
    badge = f'{index:02d}/07'
    badge_box = draw.textbbox((0, 0), badge, font=badge_font)
    draw.text((72 - (badge_box[2] - badge_box[0]) // 2, 42), badge, font=badge_font, fill=GREEN)

    name_font = fit_font(draw, name, 795, 57, 40)
    draw.text((145, 23), name, font=name_font, fill=WHITE)
    draw.line((145, 98, 930, 98), fill=GOLD + (220,), width=3)

    label_font = font(27)
    draw.text((54, 126), 'HOẠT CHẤT', font=label_font, fill=GOLD)
    active_font = fit_font(draw, active, 660, 36, 25)
    active_box = draw.textbbox((0, 0), active, font=active_font)
    if active_box[2] <= 660:
        draw.text((270, 121), active, font=active_font, fill=WHITE)
    else:
        words = active.split()
        midpoint = len(words) // 2
        first = ' '.join(words[:midpoint])
        second = ' '.join(words[midpoint:])
        two_line_font = fit_font(draw, max((first, second), key=len), 660, 29, 23)
        draw.text((270, 109), first, font=two_line_font, fill=WHITE)
        draw.text((270, 151), second, font=two_line_font, fill=WHITE)
    canvas.save(OVERLAYS / f'card_{index:02d}.png')


def render():
    OVERLAYS.mkdir(parents=True, exist_ok=True)
    make_logo()
    make_footer()
    for index, (name, active, *_timing) in enumerate(CARDS, start=1):
        make_card(index, name, active)

    command = [
        'ffmpeg', '-y', '-i', str(SOURCE),
        '-i', str(OVERLAYS / 'logo-watermark.png'),
        '-i', str(OVERLAYS / 'footer.png'),
    ]
    for index in range(1, len(CARDS) + 1):
        command += ['-i', str(OVERLAYS / f'card_{index:02d}.png')]

    filters = [
        '[0:v][1:v]overlay=24:24:eof_action=repeat:format=auto[vlogo]',
        "[vlogo][2:v]overlay=0:1770:eof_action=repeat:format=auto:enable='between(t,0,65.78)'[v0]",
    ]
    previous = 'v0'
    for index, (_name, _active, start, end, y) in enumerate(CARDS, start=1):
        current = f'v{index}'
        filters.append(
            f'[{previous}][{index + 2}:v]overlay=50:{y}:eof_action=repeat:format=auto:'
            f"enable='between(t,{start},{end})'[{current}]"
        )
        previous = current

    command += [
        '-filter_complex', ';'.join(filters),
        '-map', f'[{previous}]', '-map', '0:a',
        '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '27',
        '-maxrate', '1500k', '-bufsize', '3000k',
        '-c:a', 'aac', '-b:a', '96k',
        '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
        '-metadata', 'title=Agrotech Truong Lam - Logo va hoat chat V3',
        str(OUTPUT),
    ]
    subprocess.run(command, check=True)
    print(OUTPUT)


if __name__ == '__main__':
    render()
