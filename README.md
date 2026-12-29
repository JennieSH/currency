# 匯率 FX

English | [繁體中文](README.zh-TW.md)

See one amount in several currencies at once, and do the math while you convert. Made for travel, online shopping and anyone who often compares prices across currencies.

**[Open the app](https://jenniesh.github.io/currency/)**. It's free, with no sign-up.

## Features

- **Several currencies at a glance**: type once and every currency you pinned updates.
- **Built-in calculator**: enter `1200+350×2` and see the converted total right away.
- **Works offline**: after your first visit, it uses the last saved rates when you have no connection.
- **153 currencies**: search by code, currency name or country, in Chinese or English.

## Screenshots

| Convert and calculate | Dark mode | Currency list | Settings |
| :---: | :---: | :---: | :---: |
| <img src="docs/screenshots/home.png" width="200" alt="Home screen converting 1,200+350×2 TWD into three currencies"> | <img src="docs/screenshots/home-dark.png" width="200" alt="Home screen in dark mode"> | <img src="docs/screenshots/list.png" width="200" alt="Currency list with pinned and popular currencies"> | <img src="docs/screenshots/settings.png" width="200" alt="Settings for language and appearance"> |

On desktop, the keypad sits beside the cards:

<img src="docs/screenshots/desktop.png" width="800" alt="Desktop layout with cards on the left and keypad on the right">

## Getting started

1. Open the [app](https://jenniesh.github.io/currency/) in your browser.
2. Tap the currency you have and type an amount.
3. Read the other cards for the converted amounts.

To open it like a regular app, add it to your phone's home screen:

- **iPhone (Safari)**: Share → Add to Home Screen
- **Android (Chrome)**: menu → Add to Home screen

## How to use it

| To | Do this |
| --- | --- |
| Convert from another currency | Tap its card. The current amount carries over. |
| Add a currency | Tap **+**, then pick one from the list. |
| Remove a currency | Swipe its card left and tap **Unpin**. |
| Change the order | Press and hold a card, then drag it. |
| Clear the amount | Tap **C**. |
| Change the language or theme | Tap the gear icon. Choose Chinese or English, and light or dark. **Auto** follows your device. |

## Good to know

- **These are mid-market rates, not bank rates.** The amount you get from a bank, card or exchange counter will differ.
- **Rates update once a day.** The time of the last update is at the top of the home screen.
- **Your settings stay in this browser.** Pinned currencies and preferences don't sync between devices, and clearing the site's data resets them.

## FAQ

**Why is the result different from my bank's?**
Banks set their own buy and sell rates and may charge fees. This app shows the mid-market rate.

**How do I know if the rates are old?**
Check the update time at the top. The app also shows a notice when rates are more than three days old.

**Which devices has it been tested on?**
The features above were checked in Chrome on a Mac, including at phone size. They have not been verified on a physical iPhone or Android phone, or in other browsers.

## Tech

- **React and TypeScript**, built with Vite. There is no backend.
- **GitHub Actions** fetches rates once a day and redeploys the site, so visitors never call the rates API directly.
- **A service worker and local storage** keep the app and the last rates available offline.
- **A small expression parser** handles the calculator, with × and ÷ before + and −.
- **Full-precision amounts** are kept when you switch currencies, so going back and forth adds no rounding error.

Rates come from [ExchangeRate-API](https://www.exchangerate-api.com).

## Development

See the [development guide](docs/DEVELOPMENT.md) for setup, project structure and deployment.
