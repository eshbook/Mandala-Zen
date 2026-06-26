import { MandalaDefinition, ColoringHistoryEntry } from "../../types";

export async function generateTimelapse(
  mandala: MandalaDefinition,
  history: ColoringHistoryEntry[],
): Promise<string> {
  return new Promise((resolve) => {
    const canvas = document.createElement("canvas");
    canvas.width = 1000;
    canvas.height = 1000;
    const ctx = canvas.getContext("2d");
    if (!ctx) {
      resolve("");
      return;
    }

    // Attempt to use webm, fallback to mp4 if needed (though webm is standard in Chrome for MediaRecorder)
    let mimeType = "video/webm";
    if (!MediaRecorder.isTypeSupported(mimeType)) {
      mimeType = "video/mp4";
    }

    const stream = canvas.captureStream(30); // 30 FPS
    const recorder = new MediaRecorder(stream, { mimeType });
    const chunks: Blob[] = [];

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };

    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mimeType });
      resolve(URL.createObjectURL(blob));
    };

    recorder.start();

    const colors: Record<string, string> = {};

    // Target ~5-10 seconds total. 30 fps * 5 sec = 150 frames.
    const totalFramesTarget = 150;
    const stepsPerFrame = Math.max(
      1,
      Math.ceil(history.length / totalFramesTarget),
    );

    let currentStep = 0;

    const drawFrame = () => {
      if (currentStep > history.length) {
        // Hold final frame for 1 second
        setTimeout(() => recorder.stop(), 1000);
        return;
      }

      // Apply multiple steps if needed to speed up the timelapse
      for (let i = 0; i < stepsPerFrame && currentStep < history.length; i++) {
        const step = history[currentStep];
        if (step.color) {
          colors[step.pathId] = step.color;
        } else {
          delete colors[step.pathId];
        }
        currentStep++;
      }

      // Draw background
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(0, 0, 1000, 1000);

      // Draw all paths
      for (const path of mandala.paths) {
        const p = new Path2D(path.d);
        if (colors[path.id]) {
          ctx.fillStyle = colors[path.id];
          ctx.fill(p);
        }
        ctx.strokeStyle = "#1e293b"; // Slate 800
        ctx.lineWidth = 2;
        ctx.stroke(p);
      }

      // If we finished history, increment currentStep past history.length to trigger stop on next call
      if (currentStep === history.length) {
        currentStep++;
      }

      // Schedule next frame
      requestAnimationFrame(drawFrame);
    };

    // Draw initial blank state
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(0, 0, 1000, 1000);
    for (const path of mandala.paths) {
      const p = new Path2D(path.d);
      ctx.strokeStyle = "#1e293b";
      ctx.lineWidth = 2;
      ctx.stroke(p);
    }

    // Wait a brief moment before starting the actual drawing
    setTimeout(() => {
      requestAnimationFrame(drawFrame);
    }, 500);
  });
}
