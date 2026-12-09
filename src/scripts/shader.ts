// Draws the approved ring pattern with WebGPU, keeping a 2D canvas version for browsers without it.
import { setup, render } from './shader-module'

type Params = { ringCount: number; falloff: number; inverseFalloff: boolean; offset: number; transform: { x: number; y: number; radius: number }; color: { r: number; g: number; b: number; a: number } }
type ShaderFrame = {
  state: Record<string, unknown>
  params: Record<string, unknown>
  output: { width: number; height: number; format: GPUTextureFormat; createView: () => GPUTextureView }
}

function drawFallback(canvas: HTMLCanvasElement, params: Params) {
  const context = canvas.getContext('2d')
  if (!context) return
  canvas.style.visibility = 'visible'
  const draw = () => {
    const rect = canvas.getBoundingClientRect();
    const ratio = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.max(1, Math.round(rect.width * ratio));
    canvas.height = Math.max(1, Math.round(rect.height * ratio));
    context.scale(ratio, ratio);
    const { transform, color } = params;
    const unit = rect.height * transform.radius / 50;
    if (!unit) return;
    const step = unit / params.ringCount;
    const x = rect.width * transform.x / 100;
    const y = rect.height * transform.y / 100;
    const extent = Math.hypot(Math.max(x, rect.width - x), Math.max(y, rect.height - y));
    context.strokeStyle = `rgb(${color.r * 255} ${color.g * 255} ${color.b * 255})`;
    context.lineWidth = step / 2;
    for (let index = 0; index < Math.ceil(extent / step) + 1; index++) {
      const distance = (index + .25 + 1 - params.offset) / params.ringCount;
      const fade = Math.exp(-distance * params.falloff);
      context.globalAlpha = color.a * (params.inverseFalloff ? 1 - fade : fade);
      context.beginPath();
      context.arc(x, y, distance * unit, 0, Math.PI * 2);
      context.stroke();
    }
  };
  new ResizeObserver(draw).observe(canvas)
  draw()
}

async function drawWebGpu(canvas: HTMLCanvasElement, fallback: HTMLCanvasElement, params: Params & Record<string, unknown>) {
  let observer: ResizeObserver | undefined;
  let device: GPUDevice | undefined;
  async function initialize() {
    const adapter = await navigator.gpu.requestAdapter();
    if (!adapter) return;
    device = await adapter.requestDevice();
    canvas.style.visibility = "visible";
    void device.lost.then(() => {
      observer?.disconnect();
      canvas.style.visibility = "hidden";
      if (fallback) fallback.style.visibility = "visible";
    });
    const context = canvas.getContext("webgpu");
    if (!context) return;
    const format = navigator.gpu.getPreferredCanvasFormat();
    context.configure({ device, format, alphaMode: "premultiplied" });
    const frame: ShaderFrame = {
      state: {}, params: params,
      output: { width: 1, height: 1, format, createView: () => context.getCurrentTexture().createView() },
    };
    setup(device, frame);
    const draw = () => {
      if (!device) return;
      const rect = canvas.getBoundingClientRect();
      canvas.width = Math.max(1, Math.round(rect.width * devicePixelRatio));
      canvas.height = Math.max(1, Math.round(rect.height * devicePixelRatio));
      frame.output.width = canvas.width;
      frame.output.height = canvas.height;
      render(device, frame);
      if (fallback) fallback.style.visibility = "hidden";
    };
    observer = new ResizeObserver(draw);
    observer.observe(canvas);
    draw();
  }
  await initialize()
}

for (const fallback of document.querySelectorAll<HTMLCanvasElement>('canvas[data-shader]')) {
  const canvas = fallback.nextElementSibling as HTMLCanvasElement
  const params = JSON.parse(fallback.dataset.shader!) as Params & Record<string, unknown>
  drawFallback(fallback, params)
  if (navigator.gpu) drawWebGpu(canvas, fallback, params).catch(() => {})
}
