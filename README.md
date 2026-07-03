# HH Resume Bumper

HH Resume Bumper is a simple node console tool made for auto checking and bumping resumes on hh.ru.

## Setup config

`config/default.json` is example. The app reads `config/local.json`, which is required — so copy the example and edit it:

```sh
cp config/default.json config/local.json
```

Then edit `config/local.json`:

In `token` set your hhtoken from browser storage/cookies

In `resumeBumper.checkInterval` set desired resume check interval in MS (Higher is better but default value is fine)

In `resumeBumper.bumpInterval` set desired resume bump interval in MS, useful if you have multiple resumes

In `activityBoost.checkInterval` set desired vacancy view interval in MS, use this if you need to keep your activity score up to 100

### Multiple accounts

Now the config supports running multiple HH accounts in one process

Where each key is an account name (for example `default`, `default-2`)

## Install && Launch

```sh
yarn install
yarn build
yarn start
```

For development with watch mode:

```sh
yarn dev
```

Set the log level via `LOG_LEVEL` (e.g. `LOG_LEVEL=debug yarn start`). Defaults to `info`.

A little advice: run the program through **pm2** on a VPS to forget about it and not care about restarts on crash.

**Or just use the included docker container. (`docker-compose up -d`)**

> Note: The program is made for fun, personal use, without any obligation and mandatory further support.
