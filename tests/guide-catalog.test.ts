import {expect,test} from 'vitest';
import {guideItems,searchGuide} from '../apps/desktop/src/guide-catalog.ts';
test('the guide searches commands, categories and notes without changing its catalog',()=>{
 expect(searchGuide('TIMER').map(item=>item.title)).toContain('Start a timer');
 expect(searchGuide('local command').map(item=>item.title)).toContain('Check HARMONY');
 expect(searchGuide('screen approval').map(item=>item.title)).toContain('Ask about your screen');
 expect(searchGuide('xyz-no-match')).toEqual([]);expect(searchGuide('')).toHaveLength(guideItems.length);
 expect(new Set(guideItems.map(item=>item.title)).size).toBe(guideItems.length);
});
