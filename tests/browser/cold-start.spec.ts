import {test,expect,chromium} from '@playwright/test';
import {mkdtemp,rm} from 'node:fs/promises';
import {join,dirname,basename} from 'node:path';
import {tmpdir} from 'node:os';
test('saves and all puzzle assets survive a full browser shutdown and offline restart',async()=>{
 const profile=await mkdtemp(join(tmpdir(),'tuff-offline-'));
 const baseURL=process.env.TEST_URL||'http://localhost:4173';
 let browser=await chromium.launchPersistentContext(profile,{channel:'chrome',headless:true});
 try{
  let page=await browser.newPage();await page.goto(baseURL);await expect(page.locator('#offline')).toContainText('Ready to play offline');
  await page.locator('[data-game="sudoku"]').click();await page.locator('[data-level="49"]').click();const cell=page.locator('.number.entry').first();const id=await cell.getAttribute('data-cell');await cell.click();await page.locator('[data-action="notes"]').click();await page.locator('[data-number="8"]').click();await browser.close();
  browser=await chromium.launchPersistentContext(profile,{channel:'chrome',headless:true,offline:true});page=await browser.newPage();await page.goto(baseURL);await expect(page.locator('#offline')).toContainText('Ready to play offline');await page.locator('[data-game="sudoku"]').click();await page.locator('[data-level="49"]').click();await expect(page.locator(`[data-cell="${id}"] .pencil`)).toContainText('8');await page.locator('.brand').click();await page.locator('[data-game="words"]').click();await page.locator('[data-level="50"]').click();await expect(page.locator('.letter')).toHaveCount(144);
 }finally{await browser.close();if(dirname(profile)===tmpdir()&&basename(profile).startsWith('tuff-offline-'))await rm(profile,{recursive:true,force:true});}
});
