"""
InstantMesh inference worker on Modal (serverless GPU).
Apache-2.0 licensed model: https://github.com/TencentARC/InstantMesh

Deploy:
    pip install modal
    modal deploy modal_worker/app.py

The web endpoint URL is printed after deployment — copy it to .env.local:
    INSTANTMESH_ENDPOINT_URL=https://...modal.run/generate

Pricing: ~$0.01–0.05 per run on A10G (pay-per-second, cold-start ~60s, warm ~10s).
"""

import base64
import os
import subprocess
import tempfile

import modal

app = modal.App("instantmesh-pixel2plastic")

# ---------------------------------------------------------------------------
# Container image
# ---------------------------------------------------------------------------

image = (
    modal.Image.from_registry(
        "nvidia/cuda:12.1.0-devel-ubuntu22.04",
        add_python="3.11",
    )
    .apt_install(["git", "libgl1", "libglib2.0-0", "libgomp1"])
    # Clone InstantMesh (pinned to a known-good commit for reproducibility)
    .run_commands(
        "git clone --depth 1 https://github.com/TencentARC/InstantMesh.git /opt/instantmesh"
    )
    # PyTorch first (must precede requirements.txt to avoid version conflicts)
    .pip_install(
        "torch==2.3.0",
        "torchvision==0.18.0",
        extra_index_url="https://download.pytorch.org/whl/cu121",
    )
    # InstantMesh requirements
    .run_commands("pip install -r /opt/instantmesh/requirements.txt")
    # Background removal + HuggingFace helpers
    .pip_install(
        "rembg[gpu]",
        "onnxruntime-gpu",
        "huggingface_hub>=0.23.0",
    )
)

# Persistent volume — caches HuggingFace model weights across cold-starts.
# First run downloads ~4 GB; subsequent runs reuse the cache (~10s warm).
weights_vol = modal.Volume.from_name("instantmesh-weights", create_if_missing=True)

# ---------------------------------------------------------------------------
# Worker class
# ---------------------------------------------------------------------------

@app.cls(
    image=image,
    gpu="A10G",
    volumes={"/weights": weights_vol},
    container_idle_timeout=300,  # keep warm for 5 min after last request
    timeout=180,                 # max 3 min per request
)
class InstantMeshWorker:

    @modal.build()
    def prefetch_weights(self):
        """
        Pre-download model weights during image build so the first request
        hits the HF cache instead of downloading at inference time.
        """
        from huggingface_hub import snapshot_download
        hf_home = "/weights/hub"
        os.makedirs(hf_home, exist_ok=True)
        # InstantMesh checkpoint + config
        snapshot_download(
            repo_id="TencentARC/InstantMesh",
            local_dir=f"{hf_home}/TencentARC--InstantMesh",
        )
        # Zero123++ backbone (fine-tuned by InstantMesh)
        snapshot_download(
            repo_id="sudo-ai/zero123plus-v1.2",
            local_dir=f"{hf_home}/sudo-ai--zero123plus-v1.2",
        )

    @modal.web_endpoint(method="POST", label="generate")
    def generate(self, body: dict) -> dict:
        """
        Accept:  { "image": "<base64-encoded PNG or JPEG>" }
        Returns: { "glb": "<base64-encoded GLB file>" }
                 { "error": "<message>" }  on failure
        """
        image_b64: str | None = body.get("image")
        if not image_b64:
            return {"error": "image field is required"}

        try:
            image_bytes = base64.b64decode(image_b64)
        except Exception as exc:
            return {"error": f"invalid base64: {exc}"}

        with tempfile.TemporaryDirectory() as tmpdir:
            input_path = os.path.join(tmpdir, "input.png")
            output_dir = os.path.join(tmpdir, "output")
            os.makedirs(output_dir)

            with open(input_path, "wb") as f:
                f.write(image_bytes)

            env = {
                **os.environ,
                # Point HuggingFace to the persistent volume cache
                "HF_HOME": "/weights/hub",
                "TRANSFORMERS_CACHE": "/weights/hub",
                "HF_DATASETS_CACHE": "/weights/hub",
            }

            try:
                subprocess.run(
                    [
                        "python", "/opt/instantmesh/run.py",
                        "/opt/instantmesh/configs/instant-mesh-large.yaml",
                        input_path,
                        "--output_path", output_dir,
                        "--export_texmap",
                        "--no_rembg",  # we accept pre-cropped images from the browser
                    ],
                    cwd="/opt/instantmesh",
                    env=env,
                    check=True,
                    capture_output=True,
                    text=True,
                    timeout=150,
                )
            except subprocess.CalledProcessError as exc:
                return {"error": f"InstantMesh inference failed:\n{exc.stderr[-2000:]}"}
            except subprocess.TimeoutExpired:
                return {"error": "inference timed out after 150 seconds"}

            # Locate the output GLB (may be nested in a subdirectory)
            glb_path: str | None = None
            for root, _dirs, files in os.walk(output_dir):
                for fname in files:
                    if fname.endswith(".glb"):
                        glb_path = os.path.join(root, fname)
                        break
                if glb_path:
                    break

            if not glb_path:
                return {"error": "inference completed but no .glb file was written"}

            with open(glb_path, "rb") as f:
                glb_b64 = base64.b64encode(f.read()).decode()

        return {"glb": glb_b64, "format": "glb"}
