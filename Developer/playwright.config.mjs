// Define browser projects for the distribution tests. The tablet profile simulates touch and viewport dimensions.
import {defineConfig, devices} from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  fullyParallel: false,
  workers: 1,
  forbidOnly: Boolean(process.env.CI),
  retries: 0,
  timeout: 25000,
  reporter: [["list"], ["json", {outputFile:"test-output/playwright.json"}], ["html", {outputFolder:"test-output/html", open:"never"}]],
  outputDir:"test-output/browser",
  use: {locale:"en-US", offline:true, trace:"retain-on-failure", screenshot:"only-on-failure"},
  projects: [
    ...["chromium","firefox","webkit"].map(browserName => ({name:browserName, use:{browserName}, testIgnore:"**/*.tablet.spec.mjs"})),
    {name:"chrome",use:{browserName:"chromium",channel:"chrome"},testIgnore:"**/*.tablet.spec.mjs"},
    {name:"edge",use:{browserName:"chromium",channel:"msedge"},testIgnore:"**/*.tablet.spec.mjs"},
    {name:"tablet",use:{...devices["iPad Mini"],browserName:"webkit"},testMatch:"**/*.tablet.spec.mjs"},
  ],
});
