import {test,expect} from '@playwright/test';
import words from '../../src/data/words.json' with {type:'json'};
import sudokus from '../../src/data/sudoku.json' with {type:'json'};

for(const game of ['words','sudoku'] as const){
 test(`${game}: top-right Next Level, scroll down on solve, persistent green completed tiles`,async({page})=>{
  await page.setViewportSize({width:320,height:568});
  await page.goto('/');
  const puzzle=game==='words'?words[0]:sudokus[0];
  const empty=sudokus[0].board.flatMap((n,i)=>n?[]:[i]).at(-1)!;
  const saved={found:game==='words'?words[0].words.slice(0,-1):[],entries:game==='sudoku'?sudokus[0].solution.map((n,i)=>sudokus[0].board[i]||i===empty?0:n):Array(81).fill(0),notes:Array.from({length:81},()=>[]),completed:false,started:true,wins:0};
  await page.evaluate(({id,saved})=>localStorage.setItem(`tuff:v1:${id}`,JSON.stringify(saved)),{id:puzzle.id,saved});
  await page.locator(`[data-game="${game}"]`).click();
  await expect(page.locator('[data-level="1"]')).toHaveClass(/in-progress/);
  await page.locator('[data-level="1"]').click();
  const topNext=page.locator('.puzzle-top .top-next');
  await expect(topNext).toBeInViewport({ratio:1});
  expect((await topNext.boundingBox())!.x).toBeGreaterThan(160);
  await topNext.click();
  await expect(page.locator('.puzzle-top')).toContainText('Level 2 / 100');
  await page.locator('.puzzle-top [data-action="picker"]').click();
  await expect(page.locator('[data-level="1"]')).toHaveClass(/in-progress/);
  await page.locator('[data-level="1"]').click();
  if(game==='words'){
   const path=words[0].paths.at(-1)!;
   await page.locator(`[data-cell="${path[0]}"]`).tap();
   await page.locator(`[data-cell="${path.at(-1)}"]`).tap();
  }else{
   await page.locator(`[data-cell="${empty}"]`).click();
   await page.locator(`[data-number="${sudokus[0].solution[empty]}"]`).click();
  }
  await expect(page.getByRole('heading',{name:'Level 1 complete!'})).toBeInViewport();
  const next=page.locator('.win').getByRole('button',{name:'Next Level →',exact:true});
  await expect(next).toBeInViewport({ratio:1});
  await expect(next).toBeFocused();
  await expect(topNext).toBeInViewport({ratio:1});
  await expect.poll(()=>page.evaluate(()=>window.scrollY)).toBeGreaterThan(300);
  const completion=await page.locator('.win').boundingBox();
  const puzzleBoard=await page.locator('.puzzle-layout').boundingBox();
  expect(completion!.y).toBeGreaterThan(puzzleBoard!.y+puzzleBoard!.height);
  expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBe(320);
  await expect(page.locator('.win')).toContainText('1 of 100');
  await page.screenshot({path:`test-results/${game}-completion-320.png`});
  if(game==='sudoku'){
   await page.locator('[data-action="undo"]').click();
   expect(await page.evaluate(id=>JSON.parse(localStorage.getItem(`tuff:v1:${id}`)!).completed,puzzle.id)).toBe(true);
  }
  await page.locator('.puzzle-top [data-action="picker"]').click();
  const done=page.locator('[data-level="1"]'),unplayed=page.locator('[data-level="2"]');
  await expect(done).toHaveClass(/completed/);
  await expect(done.locator('.level-status')).toHaveText('✓ Completed');
  expect(await done.evaluate(el=>getComputedStyle(el).backgroundColor)).not.toBe(await unplayed.evaluate(el=>getComputedStyle(el).backgroundColor));
  await done.scrollIntoViewIfNeeded();
  await page.screenshot({path:`test-results/${game}-completed-levels-320.png`});
  await page.reload();
  await page.locator(`[data-game="${game}"]`).click();
  await expect(done).toHaveClass(/completed/);
  await done.click();
  await next.click();
  await expect(page.locator('.puzzle-top')).toContainText('Level 2 / 100');
  await page.locator('.puzzle-top [data-action="picker"]').click();
  await done.click();
  await page.locator('[data-action="replay"]').click();
  await expect(page.locator('.win')).toHaveCount(0);
  await page.locator('.puzzle-top [data-action="picker"]').click();
  await expect(done).toHaveClass(/completed/);
  await expect(done.locator('.level-status')).toHaveText('✓ Completed');
 });
}
