import subprocess, os, json, time

# Read .env.vbee properly in Python
env_path = '/home/openclaw/.openclaw/workspace/.env.vbee'
env_vars = {}
with open(env_path) as f:
    for line in f:
        line = line.strip()
        if line and not line.startswith('#'):
            parts = line.split('=', 1)
            if len(parts) == 2:
                k, v = parts[0].strip(), parts[1].strip().strip("'\"")
                if k.startswith('export '): k = k[7:].strip()
                env_vars[k] = v

TOKEN = env_vars.get('VBEE_TOKEN')
APP_ID = env_vars.get('VBEE_APP_ID')
ENDPOINT = env_vars.get('VBEE_TTS_ENDPOINT', 'https://api.vbee.vn/v1/tts')
VOICE = 'n_hanoi_male_manh_hung_full'
WEBHOOK = env_vars.get('VBEE_WEBHOOK_URL', 'https://api.vbee.vn/')
SPEED = float(env_vars.get('VBEE_SPEED', '1.0'))

os.makedirs('audio', exist_ok=True)
os.makedirs('output', exist_ok=True)

scenes = [
    {"id":1,"duration":5.0,"text":"Một mùa ớt bội thu, bắt đầu từ những quyết định đúng đắn ngay từ đầu vụ.","video":"/root/.openclaw/media/inbound/Drone_flying_over_chili_plantation_b6d51234---5c86599e-1af6-4f66-8617-e43b6e589ee5.mp4","gfx":"TRƯỜNG LÂM – GIẢI PHÁP BẢO VỆ MÙA ỚT"},
    {"id":2,"duration":7.0,"text":"Sâu ăn lá tấn công lá non, làm suy giảm sức sống của cây. Matsu Power 12SC với hoạt chất Chlorfenapyr và Lufenuron giúp nhà nông chủ động bảo vệ tán lá.","video":"/root/.openclaw/media/inbound/Caterpillar_chewing_chili_pepper_29a895b1---0ec9f4a5-28b9-40d9-a65b-a3e51a484d28.mp4","image":"/root/.openclaw/workspace-web-agent/agrotech-truong-lam/assets/matsu-power-12sc-photo-v2.jpg","gfx":"MATSU POWER 12SC – Chống sâu ăn lá"},
    {"id":3,"duration":8.0,"text":"Sâu đục quả gây thiệt hại trực tiếp đến năng suất. Sharking 25SC và Pitako USA 18.5SC là giải pháp bảo vệ quả ớt khỏi sâu đục.","video":"/root/.openclaw/media/inbound/Larva_damaging_chili_pepper_fruit_57140c69---19b31050-5b8e-40bf-a280-d907b07f7649.mp4","image1":"/root/.openclaw/workspace-web-agent/agrotech-truong-lam/assets/sharking-25sc-cutout-v2.png","image2":"/root/.openclaw/workspace-web-agent/agrotech-truong-lam/assets/pitako-usa-18-5sc-cutout-v2.png","gfx":"SHARKING 25SC | PITAKO USA 18.5SC – Chống sâu đục quả"},
    {"id":4,"duration":5.0,"text":"Bọ phấn, bọ trĩ và rầy chích hút làm cây vàng lá, chậm phát triển. Rocky 150SC và Cetamiusavb 35WG kiểm soát côn trùng chích hút hiệu quả.","video":"/root/.openclaw/media/inbound/openclaw-staged-349e3c17-37de-42b2-8be8-ee3229a5ea28/Insects_feeding_on_chili_plants_320788c7---5ca93889-2ce1-46b9-8a5d-fe8fa54c7262.mp4","image1":"/root/.openclaw/workspace-web-agent/agrotech-truong-lam/assets/rocky-150sc-cutout-v4.png","image2":"/root/.openclaw/workspace-web-agent/agrotech-truong-lam/assets/cetamiusavb-35wg.jpg","gfx":"ROCKY 150SC | CETAMIUSAVB 35WG – Chống côn trùng chích hút"},
    {"id":5,"duration":11.0,"text":"Bệnh thán thư và đốm lá lây lan nhanh trong điều kiện ẩm ướt. Rhett 60WG và Unizeb M-45 80WP bảo vệ vườn ớt toàn diện khỏi bệnh nấm.","video":"/root/.openclaw/media/inbound/Chili_crop_protection_commercial_712766db---1f38b389-fe1b-4ea1-8752-1a50ca4d2774.mp4","image1":"/root/.openclaw/workspace-web-agent/agrotech-truong-lam/assets/rhett-60wg-cutout-v2.webp","image2":"/root/.openclaw/workspace-web-agent/agrotech-truong-lam/assets/unizeb-m45-80wp.jpg","gfx":"RHETT 60WG | UNIZEB M-45 80WP – Chống bệnh nấm"},
    {"id":6,"duration":14.0,"text":"Chủ động quản lý sâu bệnh từ đầu vụ, nhà nông yên tâm thu hoạch bội thu. Agrotech Trường Lâm đồng hành cùng nhà nông Việt Nam.","video":"/root/.openclaw/media/inbound/Farmer_harvests_red_chili_peppers_7ce3b51e_1---6b349875-c11a-434a-83a8-a83eb2a0de8f.mp4","gfx":"ĐỒNG HÀNH CÙNG NHÀ NÔNG VIỆT"},
    {"id":7,"duration":12.0,"text":"Agrotech Trường Lâm, bảy sản phẩm bảo vệ cây trồng. Hotline 0388 051 282. Website: agrotechtruonglam.com.vn. Cùng Trường Lâm cho mùa ớt bội thu.","image":"/root/.openclaw/workspace-web-agent/agrotech-truong-lam/assets/tuktuk-20sc-cutout-v2.webp","gfx":"AGROTECH TRƯỜNG LÂM | Hotline: 0388 051 282 | agrotechtruonglam.com.vn"},
]

import urllib.request, urllib.error
def vbee_tts(text, out_path):
    body = {"text": text, "voiceCode": VOICE, "speed": SPEED, "audioFormat": "mp3", "webhookUrl": WEBHOOK}
    req = urllib.request.Request(ENDPOINT, data=json.dumps(body).encode(), headers={
        "Authorization": f"Bearer {TOKEN}", "App-Id": APP_ID, "Content-Type": "application/json", "Accept": "application/json"}, method="POST")
    try:
        with urllib.request.urlopen(req, timeout=60) as r:
            res = json.loads(r.read().decode())
            audio_url = res.get("audio_url") or res.get("data", {}).get("audio_url")
            if audio_url:
                urllib.request.urlretrieve(audio_url, out_path)
                return True
            else:
                print(f"Vbee no audio_url: {res}")
                return False
    except urllib.error.HTTPError as e:
        print(f"Vbee HTTP {e.code}: {e.read().decode()}")
        return False

# Generate audio for each scene
for s in scenes:
    audio_path = f"audio/cang{s['id']}.mp3"
    if not os.path.exists(audio_path) or os.path.getsize(audio_path) < 1000:
        print(f"Generating Vbee for scene {s['id']}...")
        ok = vbee_tts(s['text'], audio_path)
        if ok: print(f"  -> Done")
        else: print(f"  -> FAILED")
        time.sleep(1)
    else:
        print(f"Scene {s['id']} audio exists.")

# Build each scene video with ffmpeg
scene_videos = []
for s in scenes:
    audio_path = f"audio/cang{s['id']}.mp3"
    out_video = f"output/scene_{s['id']:02d}.mp4"
    scene_videos.append(out_video)
    
    vf = []
    inputs = []
    
    if 'video' in s and os.path.exists(s['video']):
        inputs.extend(['-i', s['video']])
        vf.append('[0:v]scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2,setsar=1[v0]')
        base = '[v0]'
    elif 'image' in s and os.path.exists(s['image']):
        inputs.extend(['-i', s['image']])
        vf.append('[0:v]scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2,setsar=1[v0]')
        base = '[v0]'
    else:
        inputs.extend(['-f', 'lavfi', '-i', f'color=c=0x1a3c2e:s=1080x1920:d={s["duration"]}'])
        base = '[0:v]'
    
    if 'image1' in s and os.path.exists(s['image1']):
        idx = len(inputs)//2
        inputs.extend(['-i', s['image1']])
        vf.append(f'[{idx}:v]scale=540:-1,setsar=1[img1]')
        base = f'{base}[img1]overlay=W-w-40:40'
    
    if 'image2' in s and os.path.exists(s['image2']):
        idx = len(inputs)//2
        inputs.extend(['-i', s['image2']])
        vf.append(f'[{idx}:v]scale=540:-1,setsar=1[img2]')
        base = f'{base}[img2]overlay=W-w-40:H-h-40'
    
    gfx_text = s['gfx'].replace("'", r"'\''")
    vf.append(f"{base}drawtext=text='{gfx_text}':fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:fontsize=44:fontcolor=white:borderw=2:bordercolor=black:x=(w-text_w)/2:y=h-140[final]")
    
    vf_str = ';'.join(vf)
    
    probe = subprocess.run(['ffprobe','-v','error','-show_entries','format=duration','-of','csv=p=0',audio_path], capture_output=True, text=True)
    audio_dur = float(probe.stdout.strip()) if probe.stdout.strip() else s['duration']
    
    cmd = ['ffmpeg','-y'] + inputs + [
        '-i', audio_path,
        '-filter_complex', vf_str,
        '-map', '[final]',
        '-map', f'{len(inputs)//2}:a',
        '-c:v', 'libx264', '-preset', 'medium', '-crf', '20',
        '-c:a', 'aac', '-b:a', '128k',
        '-t', str(audio_dur),
        '-pix_fmt', 'yuv420p',
        '-movflags', '+faststart',
        out_video
    ]
    print(f"Building scene {s['id']}...")
    subprocess.run(cmd, check=True)

with open('output/concat.txt','w') as f:
    for v in scene_videos:
        f.write(f"file '{v}'\n")

final = 'output/AGROTECH_TRUONG_LAM_OT_71s_9x16.mp4'
subprocess.run(['ffmpeg','-y','-f','concat','-safe','0','-i','output/concat.txt','-c','copy',final], check=True)
print(f"FINAL_SUCCESS: {final} ({os.path.getsize(final)/1e6:.1f} MB)")
