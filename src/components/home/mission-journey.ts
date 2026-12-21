import { getHospitalEntryTravel, HOSPITAL_ENTRY_SCROLL } from "./hospital-entry";

const clamp = (value: number) => Math.max(0, Math.min(1, value));
const smooth = (value: number) => value * value * (3 - 2 * value);

export function getMissionJourney(width: number, height: number, elapsed: number, wallWidth: number) {
  const entranceDistance = height * HOSPITAL_ENTRY_SCROLL;
  const missionDistance = entranceDistance + height * (width < 768 ? 6.2 : 5.8);
  const introDistance = entranceDistance + height * .9;
  const turnDistance = height * 2.5;
  const overflow = Math.max(0, wallWidth - width);
  const panDistance = Math.max(height * 1.25, overflow * 1.25);
  const turn = smooth(clamp((elapsed - missionDistance) / turnDistance));
  const pan = clamp((elapsed - missionDistance - turnDistance) / panDistance);

  return {
    missionDistance,
    entranceDistance,
    introDistance,
    totalHeight: missionDistance + turnDistance + panDistance + height,
    wallStart: missionDistance + turnDistance,
    progress: clamp((elapsed - introDistance) / (missionDistance - introDistance)),
    cameraTravel: elapsed < entranceDistance
      ? getHospitalEntryTravel(width, height, elapsed)
      : Math.min(elapsed - entranceDistance, missionDistance - entranceDistance) + height * .25,
    turn,
    pan,
    panX: pan * overflow,
  };
}

