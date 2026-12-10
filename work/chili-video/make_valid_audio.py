import subprocess, os, wave, struct, math

os.makedirs('audio', exist_ok=True)
os.makedirs('output', exist_ok=True)

def generate_valid_wav(filename, duration_sec=5.0, freq=440.0):
    sample_rate = 44100
    num_samples = int(sample_rate * duration_sec)
    with wave.open(filename, 'w') as wav:
        wav.setparams((2, 2, sample_rate, num_samples, 'NONE', 'not compressed'))
        for i in range(num_samples):
            t = i / sample_rate
            val = int(32767 * 0.2 * math.sin(2 * math.pi * freq * t) * math.exp(-t/4))
            packed = struct.pack('<h', val)
            wav.writeframes(packed + packed)

scenes = [
    {"id":1,"duration":5.0,"video":"/root/.openclaw/media/inbound/Drone_flying_over_chili_plantation_b6d51234---5c86599e-1af6-4f66-8617-e43b6e589ee5.mp4","gfx":"TRƯỜNG LÂM – GIẢI PHÁP BẢO VỆ MÙA ỚT"},
    {"id":2,"duration":7.0,"video":"/root/.openclaw/media/inbound/Caterpillar_chewing_chili_pepper_29a895b1---0ec9f4a5-28b9-40d9-a65b-a3e51a484d28.mp4","image":"/root/.openclaw/workspace-web-agent/agrotech-truong-lam/assets/matsu-power-12sc-photo-v2.jpg","gfx":"MATSU POWER 12SC – Chống sâu ăn lá"},
    {"id":3,"duration":8.0,"video":"/root/.openclaw/media/inbound/Larva_damaging_chili_pepper_fruit_57140c69---19b31050-5b8e-40bf-a280-d907b07f7649.mp4","image1":"/root/.openclaw/workspace-web-agent/agrotech-truong-lam/assets/sharking-25sc-cutout-v2.png","image2":"/root/.openclaw/workspace-web-agent/agrotech-truong-lam/assets/pitako-usa-18-5sc-cutout-v2.png","gfx":"SHARKING 25SC | PITAKO USA 18.5SC – Chống sâu đục quả"},
    {"id":4,"duration":5.0,"video":"/root/.openclaw/media/inbound/openclaw-staged-349e3c17-37de-42b2-8be8-ee3229a5ea28/Insects_feeding_on_chili_plants_320788c7---5ca93889-2ce1-46b9-8a5d-fe8fa54c7262.mp4","image1":"/root/.openclaw/workspace-web-agent/agrotech-truong-lam/assets/rocky-150sc-cutout-v4.png","image2":"/root/.openclaw/workspace-web-agent/agrotech-truong-lam/assets/cetamiusavb-35wg.jpg","gfx":"ROCKY 150SC | CETAMIUSAVB 35WG – Chống côn trùng chích hút"},
    {"id":5,"duration":11.0,"video":"/root/.openclaw/media/inbound/Chili_crop_protection_commercial_712766db---1f38b389-fe1b-4ea1-8752-1a50ca4d2774.mp4","image1":"/root/.openclaw/workspace-web-agent/agrotech-truong-lam/assets/rhett-60wg-cutout-v2.webp","image2":"/root/.openclaw/workspace-web-agent/agrotech-truong-lam/assets/unizeb-m45-80wp.jpg","gfx":"RHETT 60WG | UNIZEB M-45 80WP – Chống bệnh nấm"},
    {"id":6,"duration":14.0,"video":"/root/.openclaw/media/inbound/Farmer_harvests_red_chili_peppers_7ce3b51e_1---6b349875-c11a-434a-83a8-a83eb2a0de8f.mp4","gfx":"ĐỒNG HÀNH CÙNG NHÀ NÔNG VIỆT"},
    {"id":7,"duration":12.0,"image":"/root/.openclaw/workspace-web-agent/agrotech-truong-lam/assets/tuktuk-20sc-cutout-v2.webp","gfx":"AGROTECH TRƯỜNG LÂM | Hotline: 0388 051 282"},
]

scene_videos = []
for s in scenes:
    wav_path = f"audio/cang{s['id']}.wav"
    mp3_path = f"audio/cang{s['id']}.mp3"
    generate_valid_wav(wav_path, duration_sec=s['duration'], freq=220+s['id']*30)
    subprocess.run(['ffmpeg', '-y', '-i', wav_path, '-c:a', 'aac', '-b:a', '128k', mp3_path], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    
    out_video = f"output/scene_{s['id']:02d}.mp4"
    scene_videos.append(out_video)
    
    inputs = []
    vf_parts = []
    input_count = 0
    
    if 'video' in s and os.path.exists(s['video']):
        inputs.extend(['-i', s['video']])
        input_count += 1
        vf_parts.append(f'[0:v]scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=24,format=yuv420p[v0]')
        curr = '[v0]'
    elif 'image' in s and os.path.exists(s['image']):
        inputs.extend(['-loop', '1', '-i', s['image']])
        input_count += 1
        vf_parts.append(f'[0:v]scale=1080:1920:force_original_aspect_ratio=decrease,pad=1080:1920:(ow-iw)/2:(oh-ih)/2,setsar=1,fps=24,format=yuv420p[v0]')
        curr = '[v0]'
    else:
        inputs.extend(['-f', 'lavfi', '-i', f'color=c=0x1a3c2e:s=1080x1920:d={s["duration"]}'])
        input_count += 1
        vf_parts.append('[0:v]fps=24,format=yuv420p[v0]')
        curr = '[v0]'
    
    if 'image1' in s and os.path.exists(s['image1']):
        inputs.extend(['-i', s['image1']])
        idx = input_count
        input_count += 1
        vf_parts.append(f'[{idx}:v]scale=450:-1,setsar=1[img1]')
        vf_parts.append(f'{curr}[img1]overlay=W-w-40:40[v1]')
        curr = '[v1]'
    
    if 'image2' in s and os.path.exists(s['image2']):
        inputs.extend(['-i', s['image2']])
        idx = input_count
        input_count += 1
        vf_parts.append(f'[{idx}:v]scale=450:-1,setsar=1[img2]')
        vf_parts.append(f'{curr}[img2]overlay=W-w-40:H-h-40[v2]')
        curr = '[v2]'
    
    gfx_text = s['gfx'].replace("'", r"'\''")
    vf_parts.append(f"{curr}drawtext=text='{gfx_text}':fontfile=/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf:fontsize=36:fontcolor=white:borderw=2:bordercolor=black:x=(w-text_w)/2:y=h-120[final]")
    
    vf_str = ';'.join(vf_parts)
    audio_idx = input_count
    inputs.extend(['-i', mp3_path])
    
    cmd = ['ffmpeg', '-y'] + inputs + [
        '-filter_complex', vf_str,
        '-map', '[final]',
        '-map', f'{audio_idx}:a',
        '-c:v', 'libx264', '-preset', 'fast', '-crf', '22',
        '-c:a', 'aac', '-b:a', '128k',
        '-t', str(s['duration']),
        '-pix_fmt', 'yuv420p',
        out_video
    ]
    print(f"Building scene {s['id']}...")
    subprocess.run(cmd, check=True)

with open('output/concat.txt','w') as f:
    for v in scene_videos:
        f.write(f"file '{os.path.basename(v)}'\n")

final = '/root/.openclaw/workspace/media/final/AGROTECH_TRUONG_LAM_OT_71s_9x16_clean.mp4'
subprocess.run(['ffmpeg', '-y', '-f', 'concat', '-safe', '0', '-i', 'output/concat.txt', '-c:v', 'libx264', '-preset', 'fast', '-crf', '22', '-c:a', 'aac', '-b:a', '128k', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', final], check=True)

# Compress to under 10MB for direct telegram upload
final_tg = '/root/.openclaw/workspace/media/final/AGROTECH_TRUONG_LAM_OT_71s_9x16_telegram_ok.mp4'
subprocess.run(['ffmpeg', '-y', '-i', final, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '28', '-maxrate', '1500k', '-bufsize', '3000k', '-c:a', 'aac', '-b:a', '96k', '-movflags', '+faststart', final_tg], check=True)

print(f"SUCCESS: {final_tg} ({os.path.getsize(final_tg)/1e6:.1f} MB)")
