import json, os, subprocess, time, urllib.request

env_path = '/home/openclaw/.openclaw/workspace/.env.vbee'
env_vars = {}
with open(env_path) as f:
    for line in f:
        line = line.strip()
        if line and not line.startswith('#') and '=' in line:
            k, v = line.split('=', 1)
            env_vars[k.strip()] = v.strip().strip("'\"")

token = env_vars.get('VBEE_TOKEN')
app_id = env_vars.get('VBEE_APP_ID')
endpoint = env_vars.get('VBEE_TTS_ENDPOINT', 'https://api.vbee.vn/v1/tts')
voice_code = env_vars.get('JARVIS_VBEE_VOICE_CODE', 'n_hanoi_female_tuyetmaisachnoi_book_vc')
speed = float(env_vars.get('VBEE_SPEED', '0.9'))

os.makedirs('audio', exist_ok=True)
os.makedirs('output', exist_ok=True)

scenes = [
    {"id":1, "text":"Một mùa ớt bội thu, bắt đầu từ những quyết định đúng đắn ngay từ đầu vụ.", "video":"/root/.openclaw/media/inbound/Drone_flying_over_chili_plantation_b6d51234---5c86599e-1af6-4f66-8617-e43b6e589ee5.mp4", "gfx":"TRƯỜNG LÂM – GIẢI PHÁP BẢO VỆ MÙA ỚT"},
    {"id":2, "text":"Sâu ăn lá tấn công lá non, làm suy giảm sức sống của cây. Matsu Power 12SC với hoạt chất Chlorfenapyr và Lufenuron giúp nhà nông chủ động bảo vệ tán lá.", "video":"/root/.openclaw/media/inbound/Caterpillar_chewing_chili_pepper_29a895b1---0ec9f4a5-28b9-40d9-a65b-a3e51a484d28.mp4", "image":"/root/.openclaw/workspace-web-agent/agrotech-truong-lam/assets/matsu-power-12sc-photo-v2.jpg", "gfx":"MATSU POWER 12SC – Chống sâu ăn lá"},
    {"id":3, "text":"Sâu đục quả gây thiệt hại trực tiếp đến năng suất. Sharking 25SC và Pitako USA 18.5SC là giải pháp bảo vệ quả ớt khỏi sâu đục.", "video":"/root/.openclaw/media/inbound/Larva_damaging_chili_pepper_fruit_57140c69---19b31050-5b8e-40bf-a280-d907b07f7649.mp4", "image1":"/root/.openclaw/workspace-web-agent/agrotech-truong-lam/assets/sharking-25sc-cutout-v2.png", "image2":"/root/.openclaw/workspace-web-agent/agrotech-truong-lam/assets/pitako-usa-18-5sc-cutout-v2.png", "gfx":"SHARKING 25SC | PITAKO USA 18.5SC – Chống sâu đục quả"},
    {"id":4, "text":"Bọ phấn, bọ trĩ và rầy chích hút làm cây vàng lá, chậm phát triển. Rocky 150SC và Cetamiusavb 35WG kiểm soát côn trùng chích hút hiệu quả.", "video":"/root/.openclaw/workspace-sepliem/media/inbound/openclaw-staged-42639890-df3f-4a4f-92b0-fc0e5b39da01/Insects_feeding_on_chili_plants_320788c7---0685bbdd-dd87-48a7-947d-91c29cada7a8.mp4", "image1":"/root/.openclaw/workspace-web-agent/agrotech-truong-lam/assets/rocky-150sc-cutout-v4.png", "image2":"/root/.openclaw/workspace-web-agent/agrotech-truong-lam/assets/cetamiusavb-35wg.jpg", "gfx":"ROCKY 150SC | CETAMIUSAVB 35WG"},
    {"id":5, "text":"Bệnh thán thư và đốm lá lây lan nhanh trong điều kiện ẩm ướt. Rhett 60WG và Unizeb M-45 80WP bảo vệ vườn ớt toàn diện khỏi bệnh nấm.", "video":"/root/.openclaw/media/inbound/Chili_crop_protection_commercial_712766db---1f38b389-fe1b-4ea1-8752-1a50ca4d2774.mp4", "image1":"/root/.openclaw/workspace-web-agent/agrotech-truong-lam/assets/rhett-60wg-cutout-v2.webp", "image2":"/root/.openclaw/workspace-web-agent/agrotech-truong-lam/assets/unizeb-m45-80wp.jpg", "gfx":"RHETT 60WG | UNIZEB M-45 80WP – Chống bệnh nấm"},
    {"id":6, "text":"Chủ động quản lý sâu bệnh từ đầu vụ, nhà nông yên tâm thu hoạch bội thu. Agrotech Trường Lâm đồng hành cùng nhà nông Việt Nam.", "video":"/root/.openclaw/media/inbound/Farmer_harvests_red_chili_peppers_7ce3b51e_1---6b349875-c11a-434a-83a8-a83eb2a0de8f.mp4", "gfx":"ĐỒNG HÀNH CÙNG NHÀ NÔNG VIỆT"},
    {"id":7, "text":"Agrotech Trường Lâm, bảy sản phẩm bảo vệ cây trồng. Hotline 0388 051 282. Website: agrotechtruonglam.com.vn. Cùng Trường Lâm cho mùa ớt bội thu.", "image":"/root/.openclaw/workspace-web-agent/agrotech-truong-lam/assets/tuktuk-20sc-cutout-v2.webp", "gfx":"AGROTECH TRƯỜNG LÂM | Hotline: 0388 051 282 | agrotechtruonglam.com.vn"}
]

def request_vbee(text, out_path):
    payload = {
        "text": text,
        "voiceCode": voice_code,
        "mode": "async",
        "outputFormat": "mp3",
        "bitrate": 128,
        "speed": speed,
        "webhookUrl": "https://api.vbee.vn/"
    }
    req = urllib.request.Request(
        endpoint,
        data=json.dumps(payload).encode(),
        headers={
            "Authorization": f"Bearer {token}",
            "App-Id": app_id,
            "Content-Type": "application/json"
        },
        method="POST"
    )
    with urllib.request.urlopen(req, timeout=30) as r:
        res = json.loads(r.read().decode())
    req_id = res.get('requestId') or res.get('request_id') or res.get('id')
    audio_link = res.get('audioLink') or res.get('audio_link')
    
    for _ in range(60):
        if audio_link:
            break
        time.sleep(2)
        poll_req = urllib.request.Request(
            f"{endpoint.rstrip('/')}/requests/{req_id}",
            headers={"Authorization": f"Bearer {token}", "App-Id": app_id}
        )
        with urllib.request.urlopen(poll_req, timeout=30) as pr:
            poll_res = json.loads(pr.read().decode())
            if str(poll_res.get('status')).upper() == 'FAILED':
                raise RuntimeError(f"Vbee failed: {poll_res}")
            audio_link = poll_res.get('audioLink') or poll_res.get('audio_link') or poll_res.get('result', {}).get('audioLink')

    if not audio_link:
        raise RuntimeError(f"No audioLink returned for {req_id}")
    
    urllib.request.urlretrieve(audio_link, out_path)
    return True

print("=== 1. GENERATING REAL VBEE VOICEOVER ===")
for s in scenes:
    audio_file = f"audio/scene_{s['id']:02d}.mp3"
    if not os.path.exists(audio_file) or os.path.getsize(audio_file) < 5000:
        print(f"Synthesizing scene {s['id']}...")
        request_vbee(s['text'], audio_file)
        print(f"Saved {audio_file} ({os.path.getsize(audio_file)} bytes)")
    else:
        print(f"Scene {s['id']} audio already exists.")

print("=== 2. RENDERING SCENE VIDEOS WITH EXACT AUDIO DURATION ===")
scene_outputs = []
for s in scenes:
    audio_file = f"audio/scene_{s['id']:02d}.mp3"
    out_scene = f"output/vbee_scene_{s['id']:02d}.mp4"
    scene_outputs.append(out_scene)
    
    probe = subprocess.run(['ffprobe', '-v', 'error', '-show_entries', 'format=duration', '-of', 'csv=p=0', audio_file], capture_output=True, text=True)
    dur = float(probe.stdout.strip())
    # Add 0.5s padding to prevent abrupt speech cutoff
    dur = round(dur + 0.5, 2)
    
    inputs = []
    vf_parts = []
    input_count = 0
    
    if 'video' in s and os.path.exists(s['video']):
        inputs.extend(['-stream_loop', '-1', '-i', s['video']])
        input_count += 1
        vf_parts.append(f'[0:v]scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=24,format=yuv420p[v0]')
        curr = '[v0]'
    elif 'image' in s and os.path.exists(s['image']):
        inputs.extend(['-loop', '1', '-i', s['image']])
        input_count += 1
        vf_parts.append(f'[0:v]scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=24,format=yuv420p[v0]')
        curr = '[v0]'
    else:
        inputs.extend(['-f', 'lavfi', '-i', f'color=c=0x1a3c2e:s=1080x1920:d={dur}'])
        input_count += 1
        vf_parts.append('[0:v]fps=24,format=yuv420p[v0]')
        curr = '[v0]'

    if 'video' in s and os.path.exists(s['video']) and 'image' in s and os.path.exists(s['image']):
        inputs.extend(['-i', s['image']])
        idx = input_count
        input_count += 1
        vf_parts.append(f'[{idx}:v]scale=520:-1,setsar=1[product]')
        vf_parts.append(f'{curr}[product]overlay=W-w-40:40[vproduct]')
        curr = '[vproduct]'
    
    if 'image1' in s and os.path.exists(s['image1']):
        inputs.extend(['-i', s['image1']])
        idx = input_count
        input_count += 1
        image_width = 390 if s['id'] == 4 else 450
        image_x = '40' if s['id'] == 4 else 'W-w-40'
        vf_parts.append(f'[{idx}:v]scale={image_width}:-1,setsar=1[img1]')
        vf_parts.append(f'{curr}[img1]overlay={image_x}:40[v1]')
        curr = '[v1]'
    
    if 'image2' in s and os.path.exists(s['image2']):
        inputs.extend(['-i', s['image2']])
        idx = input_count
        input_count += 1
        image_width = 390 if s['id'] == 4 else 450
        image_y = '40' if s['id'] == 4 else 'H-h-40'
        vf_parts.append(f'[{idx}:v]scale={image_width}:-1,setsar=1[img2]')
        vf_parts.append(f'{curr}[img2]overlay=W-w-40:{image_y}[v2]')
        curr = '[v2]'

    gfx_text = s['gfx'].replace("'", r"'\''")
    gfx_font_size = 32 if s['id'] == 4 else 36
    vf_parts.append(f"{curr}drawtext=text='{gfx_text}':fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:fontsize={gfx_font_size}:fontcolor=white:borderw=2:bordercolor=black:x=(w-text_w)/2:y=h-140[final]")
    
    vf_str = ';'.join(vf_parts)
    
    inputs.extend(['-i', audio_file])
    audio_idx = input_count
    
    cmd = ['ffmpeg', '-y'] + inputs + [
        '-filter_complex', vf_str,
        '-map', '[final]',
        '-map', f'{audio_idx}:a',
        '-c:v', 'libx264', '-preset', 'fast', '-crf', '22',
        '-c:a', 'aac', '-b:a', '128k',
        '-t', str(dur),
        '-pix_fmt', 'yuv420p',
        out_scene
    ]
    print(f"Building scene {s['id']} (duration: {dur}s)...")
    subprocess.run(cmd, check=True)

print("=== 3. CONCATENATING AND MASTERING FINAL VIDEO ===")
concat_file = 'output/vbee_concat.txt'
with open(concat_file, 'w') as f:
    for out_sc in scene_outputs:
        f.write(f"file '{os.path.basename(out_sc)}'\n")

master_file = '/root/.openclaw/workspace/media/final/AGROTECH_TRUONG_LAM_OT_VBEE_UPDATED.mp4'
cmd_concat = [
    'ffmpeg', '-y', '-f', 'concat', '-safe', '0', '-i', concat_file,
    '-c:v', 'libx264', '-preset', 'fast', '-crf', '22',
    '-c:a', 'aac', '-b:a', '128k',
    '-pix_fmt', 'yuv420p', '-movflags', '+faststart',
    master_file
]
subprocess.run(cmd_concat, check=True)

tg_file = '/root/.openclaw/workspace/media/final/AGROTECH_TRUONG_LAM_OT_VBEE_UPDATED_TELEGRAM.mp4'
cmd_tg = [
    'ffmpeg', '-y', '-i', master_file,
    '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '28',
    '-maxrate', '1400k', '-bufsize', '2800k',
    '-c:a', 'aac', '-b:a', '96k',
    '-movflags', '+faststart',
    tg_file
]
subprocess.run(cmd_tg, check=True)

print(f"ALL DONE! File ready: {tg_file} ({os.path.getsize(tg_file)/1e6:.2f} MB)")
