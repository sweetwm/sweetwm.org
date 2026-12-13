# sweetwm.org

Website and documentation for [Sweets](https://github.com/sweetwm/Sweets) Wayland compositor.

The site also documents the companion tools:

| Project   | What it is                                |
| --------- | ----------------------------------------- |
| Sweets    | Dynamic tiling Wayland compositor         |
| sweetbg   | Wayland wallpaper daemon                  |
| sweetidle | Wayland idle daemon                       |
| sweetlock | Screen locker for Wayland                 |
| sweetshot | Screenshot tool for Sweets                |
| sweeter   | Login screen for greetd                   |

## Development

Requires Node.js and [pnpm](https://pnpm.io/).

```bash
pnpm install
```

```bash
pnpm dev
```

Then open http://localhost:3000.

Before sending changes, make sure these pass:

```bash
pnpm lint
```

```bash
pnpm types:check
```

```bash
pnpm build
```

The site is a static export; `pnpm build` writes it to `out/`.

## Where things live

| Path                     | Contents                                                   |
| ------------------------ | ---------------------------------------------------------- |
| `content/docs/(sweets)/` | Sweets compositor docs                                     |
| `content/docs/<tool>/`   | Docs for sweetbg, sweetidle, sweetlock, sweetshot, sweeter |
| `content/releases/`      | Sweets release notes                                       |
| `src/app/(home)/`        | Landing page and releases page                             |
| `src/lib/shared.ts`      | Site name, routes and GitHub repo links                    |
| `public/`                | Images and video used by the site                          |

Docs pages are MDX. To add a page, create an `.mdx` file in the matching folder and list it in
that folder's `meta.json`.

## Contributing

Docs fixes are welcome. Describe only what Sweets actually does: behavior should match the
[Sweets repository](https://github.com/sweetwm/Sweets). Bugs in the compositor itself belong in
that repository's issue tracker.

## License

- Site code is licensed under the [MIT License](LICENSE).
- Documentation and release notes in `content/` are licensed under
  [CC BY 4.0](content/LICENSE).

Sweets itself is licensed separately under GPL-3.0-or-later; see its repository.
