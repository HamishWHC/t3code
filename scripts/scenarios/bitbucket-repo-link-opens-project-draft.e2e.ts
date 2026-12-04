import { expect } from "e2e";

import { T3_HOME } from "../e2e.config.ts";
import { run } from "./shell.ts";
import { makeState, runPromise, test, WEB } from "./t3.ts";

test(
  "A prompt link naming a Bitbucket repository opens a draft in its project",
  WEB,
  async ({ t3, app, screen }) => {
    const source = await t3.project("source");
    // Added with its remote in place, so the project has its Bitbucket identity once listed.
    const repository = `${source}-bitbucket`;
    await runPromise(run("git", ["clone", "--quiet", source, repository]));
    await runPromise(
      run("git", ["remote", "set-url", "origin", "https://bitbucket.org/example/demo.git"], {
        cwd: repository,
      }),
    );
    const { cli } = makeState(T3_HOME);
    await runPromise(cli(["project", "add", repository, "--title", "demo"]));
    try {
      await t3.open("/new?prompt=Explain%20the%20build&repo=bitbucket.org/example/demo");
      try {
        await expect(screen.getByRole("textbox")).toContainText("Explain the build", {
          timeout: 15_000,
        });
      } finally {
        await app.screenshot("bitbucket-repo-link");
      }
    } finally {
      await runPromise(cli(["project", "remove", repository, "--force"]));
    }
  },
);
