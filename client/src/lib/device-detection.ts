import type { DeviceProfile } from "@shared/schema";

export function detectDeviceProfile(): DeviceProfile {
  const cpuCores = navigator.hardwareConcurrency || 2;
  const memoryGB = (navigator as any).deviceMemory || null;

  const canvas = document.createElement("canvas");
  const gl = canvas.getContext("webgl2") || canvas.getContext("webgl");
  const hasWebGL = !!gl;
  const hasWebGL2 = !!canvas.getContext("webgl2");

  let deviceType: DeviceProfile["deviceType"] = "unknown";
  const ua = navigator.userAgent.toLowerCase();

  if (/raspberry|pi/i.test(ua)) {
    deviceType = "raspberry_pi";
  } else if (/mobile|android|iphone|ipad/i.test(ua)) {
    if (/ipad|tablet/i.test(ua) || (window.innerWidth > 768 && "ontouchstart" in window)) {
      deviceType = "tablet";
    } else {
      deviceType = "mobile";
    }
  } else if (/macbook|laptop|notebook/i.test(ua) || (cpuCores <= 4 && memoryGB && memoryGB <= 8)) {
    deviceType = "laptop";
  } else {
    deviceType = "desktop";
  }

  let recommendedFps = 15;
  let recommendedWidth = 640;
  let recommendedHeight = 480;
  let modelVariant: DeviceProfile["modelVariant"] = "lite";

  if (deviceType === "desktop" && cpuCores >= 8 && hasWebGL2) {
    recommendedFps = 30;
    recommendedWidth = 1280;
    recommendedHeight = 720;
    modelVariant = "full";
  } else if (deviceType === "laptop" && cpuCores >= 4 && hasWebGL) {
    recommendedFps = 20;
    recommendedWidth = 854;
    recommendedHeight = 480;
    modelVariant = memoryGB && memoryGB >= 8 ? "full" : "lite";
  } else if (deviceType === "raspberry_pi") {
    recommendedFps = 10;
    recommendedWidth = 320;
    recommendedHeight = 240;
    modelVariant = "lite";
  } else if (deviceType === "mobile") {
    recommendedFps = 15;
    recommendedWidth = 480;
    recommendedHeight = 360;
    modelVariant = "lite";
  } else if (deviceType === "tablet") {
    recommendedFps = 20;
    recommendedWidth = 640;
    recommendedHeight = 480;
    modelVariant = "lite";
  }

  return {
    deviceType,
    cpuCores,
    memoryGB,
    hasWebGL,
    hasWebGL2,
    recommendedFps,
    recommendedResolution: { width: recommendedWidth, height: recommendedHeight },
    modelVariant,
  };
}

export function getDeviceCapabilityScore(profile: DeviceProfile): number {
  let score = 0;

  score += Math.min(profile.cpuCores * 10, 80);

  if (profile.memoryGB) {
    score += Math.min(profile.memoryGB * 5, 40);
  }

  if (profile.hasWebGL2) {
    score += 30;
  } else if (profile.hasWebGL) {
    score += 15;
  }

  switch (profile.deviceType) {
    case "desktop":
      score += 20;
      break;
    case "laptop":
      score += 15;
      break;
    case "tablet":
      score += 10;
      break;
    case "mobile":
      score += 5;
      break;
    case "raspberry_pi":
      score += 3;
      break;
  }

  return Math.min(100, score);
}

export function canRunFullModel(profile: DeviceProfile): boolean {
  return (
    profile.hasWebGL2 &&
    profile.cpuCores >= 4 &&
    (profile.memoryGB === null || profile.memoryGB >= 4) &&
    (profile.deviceType === "desktop" || profile.deviceType === "laptop")
  );
}
