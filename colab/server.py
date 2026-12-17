"""
InstantMesh inference server — Google Colab edition.

אותו API contract כמו modal_worker/app.py.
אין צורך לשנות שום דבר ב-Next.js — רק לעדכן את ה-URL ב-.env.local.

הוראות:
  1. פתח notebook חדש ב-https://colab.research.google.com
  2. Runtime → Change runtime type → T4 GPU → Save
  3. העתק כל cell לתא נפרד והרץ בסדר (Shift+Enter)
  4. ה-URL מודפס בסוף Cell 4 — העתק ל-.env.local

הגבלות Colab חינמי:
  - Session מתנתקת אחרי ~12 שעות (URL משתנה)
  - מתאים לפיתוח ובדיקות, לא לפרודקשן
"""

# =============================================================================
# Cell 1 — בדיקת GPU + התקנת תלויות (~3 דקות)
# =============================================================================
# %%
import subprocess, sys

# ודא שיש GPU
gpu = subprocess.run(['nvidia-smi', '--query-gpu=name,memory.total',
                      '--format=csv,noheader'], capture_output=True, text=True)
if gpu.returncode != 0:
    print("⚠️  אין GPU! לך ל: Runtime → Change runtime type → T4 GPU → Save")
    sys.exit(1)
print(f"✅ GPU: {gpu.stdout.strip()}")

# Clone InstantMesh
import os
if not os.path.exists('InstantMesh'):
    subprocess.run(['git', 'clone', '--depth', '1',
                    'https://github.com/TencentARC/InstantMesh.git'], check=True)
os.chdir('InstantMesh')

# התקן תלויות
subprocess.run([sys.executable, '-m', 'pip', 'install', '-r', 'requirements.txt', '-q'], check=True)
subprocess.run([sys.executable, '-m', 'pip', 'install',
                'fastapi', 'uvicorn[standard]', 'pyngrok',
                'rembg', 'onnxruntime-gpu', '-q'], check=True)
print("✅ תלויות הותקנו")


# =============================================================================
# Cell 2 — הורדת weights (~4 GB, ~5 דקות)
# =============================================================================
# %%
from huggingface_hub import snapshot_download

os.makedirs('weights', exist_ok=True)
print("מוריד InstantMesh checkpoint...")
snapshot_download(repo_id='TencentARC/InstantMesh', local_dir='weights/InstantMesh')
print("✅ Weights הורדו")


# =============================================================================
# Cell 3 — הגדר את שרת ה-inference
# =============================================================================
# %%
import base64, tempfile, threading
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel

api = FastAPI()

class GenerateRequest(BaseModel):
    image: str  # base64 PNG / JPEG

@api.get('/health')
def health():
    return {'status': 'ok'}

@api.post('/generate')
def generate(req: GenerateRequest):
    # פענח תמונה
    try:
        image_bytes = base64.b64decode(req.image)
    except Exception:
        raise HTTPException(status_code=400, detail='invalid base64 image')

    with tempfile.TemporaryDirectory() as tmpdir:
        input_path  = os.path.join(tmpdir, 'input.png')
        output_dir  = os.path.join(tmpdir, 'output')
        os.makedirs(output_dir)

        with open(input_path, 'wb') as f:
            f.write(image_bytes)

        # הרץ InstantMesh
        result = subprocess.run(
            [
                sys.executable, 'run.py',
                'configs/instant-mesh-large.yaml',
                input_path,
                '--output_path', output_dir,
                '--export_texmap',
            ],
            capture_output=True, text=True, timeout=150,
        )

        if result.returncode != 0:
            raise HTTPException(
                status_code=500,
                detail=f"inference failed:\n{result.stderr[-2000:]}"
            )

        # מצא את קובץ ה-GLB
        glb_path = None
        for root, _, files in os.walk(output_dir):
            for fname in files:
                if fname.endswith('.glb'):
                    glb_path = os.path.join(root, fname)
                    break
            if glb_path:
                break

        if not glb_path:
            raise HTTPException(status_code=500, detail='no GLB output found')

        with open(glb_path, 'rb') as f:
            glb_b64 = base64.b64encode(f.read()).decode()

    return {'glb': glb_b64, 'format': 'glb'}

print("✅ Server מוכן")


# =============================================================================
# Cell 4 — הפעל שרת + פתח ngrok tunnel
#   קודם: הרשם חינם ב- https://dashboard.ngrok.com → copy auth token
# =============================================================================
# %%
import getpass
import uvicorn
from pyngrok import ngrok, conf

NGROK_TOKEN = getpass.getpass("הדבק ngrok auth token (מ-dashboard.ngrok.com): ")
conf.get_default().auth_token = NGROK_TOKEN

# הפעל uvicorn בthread נפרד
def _run():
    uvicorn.run(api, host='0.0.0.0', port=8000, log_level='warning')

threading.Thread(target=_run, daemon=True).start()

# פתח tunnel ציבורי
tunnel = ngrok.connect(8000)
endpoint = f"{tunnel.public_url}/generate"

print("\n" + "="*60)
print(f"✅ שרת רץ!")
print(f"   Endpoint: {endpoint}")
print("="*60)
print("\nהעתק ל-.env.local שלך:")
print(f"   NEXT_PUBLIC_INSTANTMESH_ENABLED=true")
print(f"   INSTANTMESH_ENDPOINT_URL={endpoint}")
print("="*60)
print("\n⚠️  אל תסגור את הטאב — ה-session יישאר פעיל כל עוד הוא פתוח")
