import subprocess, os, json, glob

print("Starting complete video build with Vbee narration...")

# 1. Generate narration clips using Vbee API
TOKEN = "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpYXQiOjE3OTMyNzg0ODZ9.QXjrSgmK1tFfoXVJaOTLPhcHB3dasjr_SNALTmwCvUY"
APP_ID = "3f60baaf-bd82-4f2e-b1e3-61384c82429f"

texts = [
    ("cang1.mp3", "Một mùa ớt bội thu, bắt đầu từ những quyết định đúng đắn ngay từ đầu vụ."),
    ("cang2.mp3", "Sâu ăn lá tấn công lá non, làm suy giảm sức sống của cây. Matsu Power mười hai sê xe với hoạt chất Chlorfenapyr và Lufenuron giúp nhà nông chủ động bảo vệ tán lá."),
    ("cang3.mp3", "Sâu đục quả gây thiệt hại trực tiếp đến năng suất. Sharking hai lăm sê xe và Pitako U S A mười tám phẩy năm sê xe là giải pháp bảo vệ quả ớt khỏi sâu đục."),
    ("cang4.mp3", "Bọ phấn, bọ trĩ và rầy chích hút làm cây vàng lá, chậm phát triển. Rocky một trăm năm mươi sê xe và Cetamiusavb ba mươi lăm đúp giê kiểm soát côn trùng chích hút hiệu quả."),
    ("cang5.mp3", "Bệnh thán thư và đốm lá lây lan nhanh trong điều kiện ẩm ướt. Rhett sáu mươi đúp giê và Unizeb M bốn lăm tám mươi đúp pê bảo vệ vườn ớt toàn diện khỏi bệnh nấm."),
    ("cang6.mp3", "Chủ động quản lý sâu bệnh từ đầu vụ, nhà nông yên tâm thu hoạch bội thu. Agrotech Trường Lâm đồng hành cùng nhà nông Việt Nam."),
    ("cang7.mp3", "Agrotech Trường Lâm, bảy sản phẩm bảo vệ cây trồng. Hotline không ba tám tám không năm một hai tám hai. Website: agrotechtruonglam.com.vn. Cùng Trường Lâm cho mùa ớt bội thu.")
]

import urllib.request
os.makedirs("audio", exist_ok=True)
for filename, txt in texts:
    out_path = os.path.join("audio", filename)
    if os.path.exists(out_path) and os.path.getsize(out_path) > 1000:
        print(f"Audio {filename} exists.")
        continue
    body = {
        "text": txt,
        "voiceCode": "hn_male_manh_hung_full",
        "speed": 1.0,
        "audio_format": "mp3"
    }
    req = urllib.request.Request(
        "https://api.vbee.vn/v1/tts",
        data=json.dumps(body).encode("utf-8"),
        headers={
            "Authorization": f"Bearer {TOKEN}",
            "App-Id": APP_ID,
            "Content-Type": "application/json",
            "Accept": "application/json"
        },
        method="POST"
    )
    try:
        with urllib.request.urlopen(req, timeout=60) as resp:
            res = json.loads(resp.read().decode("utf-8"))
            audio_url = res.get("audio_url") or res.get("data", {}).get("audio_url")
            if audio_url:
                urllib.request.urlretrieve(audio_url, out_path)
                print(f"Downloaded Vbee audio: {filename}")
            else:
                print(f"Vbee response error {filename}: {res}")
    except Exception as e:
        print(f"Error generating {filename}: {e}")

print("Audio generation step finished.")
