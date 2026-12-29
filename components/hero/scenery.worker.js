import { painters } from "./scenery";

// Each worker paints every nth texture, starting at its own index.
onmessage = ({ data: { start, step } }) => {
  const textures = painters
    .filter((_, i) => i % step === start)
    .map((paint) => paint().transferToImageBitmap());
  postMessage(textures, textures);
};
