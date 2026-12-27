# DeepSeek Harness

English | [中文](README.zh.md)

> ## This repository packages Linux and FreeBSD
>
> **This is not the upstream project.** It exists for one purpose: building the Linux and FreeBSD desktop packages (`.deb`/`.rpm` and `.pkg`) that upstream does not ship. No application code is developed here.
>
> - **Source code and project documentation:** [deepseek-ai/deepseek-harness](https://github.com/deepseek-ai/deepseek-harness). Every source file in a release here comes from a released upstream tag.
> - **Downloads for every platform, including Linux:** [upstream releases](https://github.com/deepseek-ai/deepseek-harness/releases). Prefer those unless you specifically need a Linux package from this repository.
> - **What this repository adds:** the Linux and FreeBSD packaging support only, applied over an upstream source archive at build time. See [Linux support source](apps/desktop/README.md#linux-support-source) and [FreeBSD packaging notes](docs/freebsd-packaging-notes.md).
>
> Linux and FreeBSD packages are published on [this repository's releases](https://github.com/wenyinos/dsh-desktop-linux/releases) and are unsigned. They ship no electron-updater feed; instead the app checks this repository's GitHub Releases (at most once every 12 hours, and on demand from **Check for Updates**) and, when a newer version is published, offers a link to its release page for a manual download and install. Nothing is downloaded or installed automatically.

DeepSeek Harness (`dsh`) is an open-source agent harness developed by [DeepSeek AI](https://deepseek.com).

It is built on an **everything-is-a-plugin** architecture and powered by [Cordis](https://github.com/cordiverse/cordis), whose design is described in [_A Programming Paradigm for Spatiotemporal Composability_](https://arxiv.org/abs/2608.25512).

Documentation: [https://deepseek-harness.github.io/deepseek-harness/](https://deepseek-harness.github.io/deepseek-harness/)

## Developer preview

DeepSeek Harness is in _developer preview_ and iterating rapidly. **THERE WILL BE COMPATIBILITY-BREAKING CHANGES.**

Review the [safety notice](SAFETY.md) before running the project.

## Run

### Run from `npm`

Install `Node.js`, then run:

```sh
npx @deepseek-ai/dsh web
```

The command starts the Web UI at `http://127.0.0.1:3080` by default and opens it in the default browser for a local launch. An SSH launch only prints the host URL because the SSH client or editor owns the local forwarded address. Pass `--no-open` to run the server without opening a browser. See [Web UI guide](docs/user/guide/index.md).

### Run from source

To run from a repository checkout:

```sh
git clone https://github.com/deepseek-ai/deepseek-harness.git
cd deepseek-harness
pnpm install
pnpm run build
pnpm dsh web
```

`pnpm run build` prepares the repository artifacts. `pnpm dsh web` uses those built artifacts without rebuilding.

## Community and support

- Submit feedback or bug reports through [GitHub Discussions](https://github.com/deepseek-ai/deepseek-harness/discussions).
- Add the [`dsh-plugin`](https://github.com/topics/dsh-plugin) topic to your plugin repository for discoverability.
- Join <a href="https://discord.gg/4MrtZUhpxg">DeepSeek Harness Discord community</a>.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Development

Start with the [development guide](docs/development.md) and [architecture documentation](docs/architecture.md).

`pnpm run dev:web` builds, serves, and rebuilds client bundles on source edits in one terminal, and `make help` lists the matching Make targets for Web and Desktop; the guide's application commands section owns the full table.

For agents, follow [AGENTS.md](AGENTS.md).

## Citation

```bibtex
@misc{deepseek-harness2026,
  title={DeepSeek Harness: Everything is a Plugin},
  author={DeepSeek-AI},
  year={2026},
  publisher={GitHub},
  howpublished={\url{https://github.com/deepseek-ai/deepseek-harness}},
}
```

## License

[MIT](LICENSE)

Third-party dependencies and their licenses are disclosed in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).
