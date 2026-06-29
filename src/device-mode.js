import { getDeviceMode, resetDeviceMode, setDeviceMode } from "./storage.js";

export function currentDeviceMode() {
  return getDeviceMode();
}

export function chooseDeviceMode(mode) {
  setDeviceMode(mode);
  document.body.dataset.deviceMode = mode;
}

export function clearDeviceMode() {
  resetDeviceMode();
  delete document.body.dataset.deviceMode;
}

export function applyDeviceModeToBody() {
  const mode = getDeviceMode();
  if (mode) {
    document.body.dataset.deviceMode = mode;
  }
  return mode;
}

