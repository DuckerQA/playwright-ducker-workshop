# Labs

Each lab is a test that looks right, passes, and still misses a real bug. Fix the test until it catches the bug, without breaking it on the clean app.

| Lab                              | Lesson                                                      | Bug                 |
| -------------------------------- | ----------------------------------------------------------- | ------------------- |
| [01](01-false-green-race)        | a web-first assertion can pass before the bug happens       | `search-race`       |
| [02](02-status-is-not-success)   | 200 OK is not proof of success                              | `order-silent-fail` |
| [03](03-focus-thief)             | `pressSequentially()` focuses first and hides a focus thief | `focus-thief`       |
| [04](04-toast-is-not-the-result) | check what the user gets, not the message about it          | `export-empty`      |
| [05](05-axe-is-not-enough)       | axe checks that an alt exists, not that it makes sense      | `alt-filename`      |

```bash
npm run lab                    # list
npm run lab -- 01              # check your exercise.spec.ts: must pass clean AND fail with the bug
npm run lab -- 01 --solution   # the reference solution
npm run labs:verify            # CI: every exercise misses its bug, every solution catches it
```

Every lab comes from a real mistake made while building this repo: fault injection caught the weak version first.
