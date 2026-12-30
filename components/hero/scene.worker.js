import { renderScene } from "./renderScene";

const canvas = new OffscreenCanvas(1, 1);
const ctx = canvas.getContext("2d");
let scene;

onmessage = ({ data }) => {
  if (data.scene) {
    scene = data.scene;
    return;
  }
  const { state, revision } = data;
  const width = Math.round(state.W * state.dpr);
  const height = Math.round(state.H * state.dpr);
  if (width !== canvas.width) canvas.width = width;
  if (height !== canvas.height) canvas.height = height;

  const projected = renderScene(ctx, scene, state);
  const image = canvas.transferToImageBitmap();
  postMessage({ image, projected, revision }, [image]);
};
