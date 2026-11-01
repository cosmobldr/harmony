import {expect,it} from 'vitest';
import {captureProcessing} from '../apps/desktop/src/audio-processing.ts';
it('reports actual browser settings without assuming requested processing is active',()=>{
 expect(captureProcessing({echoCancellation:true,noiseSuppression:false})).toEqual({echoCancellation:'on',noiseSuppression:'off',autoGainControl:'unknown'});
 expect(captureProcessing({})).toEqual({echoCancellation:'unknown',noiseSuppression:'unknown',autoGainControl:'unknown'});
 expect(captureProcessing({echoCancellation:'remote-only'} as unknown as MediaTrackSettings).echoCancellation).toBe('remote-only');
});
