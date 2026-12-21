# amethyst-connect
A minecraft bedrock addon designed to be used with Amethyst

## Development of the Addon
The `scripts-dev` directory holds all of the files for development of the addon.
Each plugin should be in its own file. This helps keep things organized.

## Publishing the Addon
Merging into `main` publishes a release automatically. Don't edit the version in the manifests: they keep the
`0.0.0` placeholder, and the release workflow works out the version and stamps it into the released packs.

The version comes from the commit messages since the last release ([Conventional Commits](https://www.conventionalcommits.org/)):
- `feat: ...` raises the minor version (2.20.2 -> 2.21.0)
- `fix: ...`, `perf: ...`, `refactor: ...`, `chore: ...` raise the patch version (2.20.2 -> 2.20.3)
- `feat!: ...` or a `BREAKING CHANGE:` footer raises the major version (2.20.2 -> 3.0.0)

The behaviour pack always gets the release's version. The resource pack keeps the version of the last release that
changed `resource_pack/`, because players download it again whenever its version changes. So release 2.23.1 can contain
resource pack 2.23.0.

A push to `main` that changes nothing in `behaviour_pack/`, `resource_pack/` or `package.json` publishes nothing.

Each release carries `target.json`, naming the BDS version Amethyst is built against (from the `@minecraft/server`
typings in `package.json`). Geode will not install a release on an older server, so update the typings when Amethyst
starts using a newer Script API.

To build locally, you should have **Node** installed. Run `npm run dev` to build the addon with Dev guild_id, otherwise `npm run bundle`
- This will create a `main.js` script in the `scripts` directory.
- Minecraft does NOT accept Typescript files, so we MUST convert it to javascript.

There is a chance you may not be able to run esbuild.js. To run it, you need to have esbuild installed.
Install it using
```
npm install --save-dev esbuild
```