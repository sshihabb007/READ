# Studios, Self-Hosting & Local Inference Engines

## 1. Self-Hosting Open Generative AI (`v2.1.0`)

Always clone **with submodules** (the workflow, agent, and design-agent workspaces depend on them):

```bash
git clone --recurse-submodules https://github.com/Anil-matcha/Open-Generative-AI.git
cd Open-Generative-AI
npm run setup
# Pick one:
npm run electron:dev   # Desktop app (supports local sd.cpp + Wan2GP inference)
npm run dev            # Web app on http://localhost:3000
# Or Docker on http://localhost:3001:
docker compose up --build -d
```

## 2. Cinema Studio Camera Modifiers

- **Cameras:** Modular 8K Digital, Full-Frame Cine Digital, Grand Format 70mm Film, Studio Digital S35, Classic 16mm Film, Premium Large Format Digital
- **Lenses:** Creative Tilt, Compact Anamorphic, Extreme Macro, 70s Cinema Prime, Classic Anamorphic, Premium Modern Prime, Warm Cinema Prime, Swirl Bokeh Portrait, Vintage Prime, Halation Diffusion, Clinical Sharp Prime
- **Focal Lengths:** `8mm`, `14mm`, `24mm`, `35mm`, `50mm`, `85mm`
- **Apertures:** `f/1.4` (Shallow DoF), `f/4` (Balanced), `f/11` (Deep Focus)

## 3. Local Inference Engine 1: `sd.cpp` (Bundled in Desktop App)

- **Hardware:** Metal GPU on Apple Silicon, CUDA/Vulkan/ROCm on Windows/Linux, CPU fallback.
- **Supported Models:** DreamShaper 8 (SD 1.5, 2.1 GB), Realistic Vision v5.1 (SD 1.5, 2.1 GB), Anything v5 (SD 1.5, 2.1 GB), SDXL Base 1.0 (6.9 GB), Z-Image Turbo / Base (needs 16 GB+ RAM + Qwen3-4B text encoder + FLUX VAE).
- **Custom Storage Path:** Set `OPEN_GENERATIVE_AI_LOCAL_AI_DIR` to place multi-GB model weights on a secondary drive (e.g., `D:\Models\open-gen-ai`).

## 4. Local Inference Engine 2: `Wan2GP` (BYO CUDA/ROCm GPU)

- **Models:** `t2v_1.3B` (Wan 2.1 1.3B, ~8 GB VRAM), `t2v_2_2` / `i2v_2_2` (Wan 2.2 14B), `hunyuan_1_5_480_t2v` (Hunyuan Video 1.5), `ltx2_22B_distilled` (LTX-2 720p), `flux` (Flux.1 Dev), `qwen_image_20B`.
- **Same machine:** Configure the local Wan2GP folder in **Settings -> Local Models -> Wan2GP** (`wgp.py --process settings.json`).
- **Remote GPU box (LAN / RunPod):** Start Wan2GP's Streamable HTTP MCP server on a trusted network:

```bash
python wgp.py --mcp --mcp-api-version 1 --mcp-transport streamable-http --mcp-host 0.0.0.0 --mcp-port 7866
```

Connect the desktop app to `http://<gpu-host>:7866/mcp` (not Gradio port 7860).
