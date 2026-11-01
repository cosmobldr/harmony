export type ProcessingSetting='on'|'off'|'remote-only'|'unknown';
export interface CaptureProcessing {echoCancellation:ProcessingSetting;noiseSuppression:ProcessingSetting;autoGainControl:ProcessingSetting;}
const setting=(value:unknown):ProcessingSetting=>value===true||value==='all'?'on':value==='remote-only'?'remote-only':value===false?'off':'unknown';

/** Browser-reported configuration only; this is not proof that acoustic echo is removed. */
export function captureProcessing(settings:Partial<MediaTrackSettings>):CaptureProcessing{
 return {echoCancellation:setting(settings.echoCancellation),noiseSuppression:setting(settings.noiseSuppression),autoGainControl:setting(settings.autoGainControl)};
}
