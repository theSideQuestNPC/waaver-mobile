export function shouldRecordSpeedSample(isActive: boolean, currentTick: number, lastSampledTick: number): boolean {
  return isActive && currentTick > lastSampledTick;
}
