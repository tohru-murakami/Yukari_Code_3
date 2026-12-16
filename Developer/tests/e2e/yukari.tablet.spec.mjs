// Exercise touch and layout in an emulated viewport. Physical iPad file handling requires a separate check.
import {expect, test} from "@playwright/test";

test("tablet WebKit can run a sample with touch and fit both screen orientations",async({page})=>{
  await page.goto(new URL("../../../Yukari.html",import.meta.url).href);
  for (const viewport of [{width:768,height:1024},{width:1024,height:768}]) {
    await page.setViewportSize(viewport);
    await page.locator("#tab-prepare").tap();
    await page.locator("#demo").tap();
    await page.locator("#continue").tap();
    await page.locator("#run").tap();
    await expect(page.locator("#results")).toBeVisible();
    await expect(page.locator("#export-result")).toBeVisible();
    expect(await page.evaluate(()=>document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width+1);
  }
});
