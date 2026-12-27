# Pokémon Showdown controller extension

An improvement of [dibend's Nintendo Switch controller extension](https://github.com/dibend/pokemon-controller). It maps gamepad buttons to battle controls on the official client and on self-hosted Showdown sites. This is browser-side support: install it in Chrome on each computer that has a controller. No change to the Showdown server is needed.

## Install and use

1. Open `chrome://extensions`, enable **Developer mode**, choose **Load unpacked**, and select this folder.
2. Open `https://battle.njtek.net` in Chrome and choose **Enter Showdown**. The battle client opens at `https://battle-njtek-net.psim.us/`, where this extension runs automatically. The official `play.pokemonshowdown.com` client also works automatically. For another self-hosted client, click the extension icon, then **Enable on this site** and grant access. That choice persists across browser restarts.
3. Connect the gamepad, press one of its buttons while the Showdown tab is focused, and open a battle. The extension popup reports whether the controller is connected and battle controls are present.

Chrome must expose the controller through the browser Gamepad API. Button numbering can vary by controller and operating system; the mapping below follows the original Nintendo Switch layout. A gamepad test page or Chrome's gamepad diagnostics can help verify its button numbers.

| Button | Action |
| --- | --- |
| A, B, X, Y | Moves 1, 2, 3, 4 |
| L, R, ZL, ZR, −, + | Switch to Pokémon 1–6 |
| Home | Toggle an available battle mechanic (Mega Evolution, Terastallization, Dynamax, or Z-Move) |

Buttons only act on visible, enabled controls. A press fires once until that button is released. The extension pauses input when the Showdown tab is hidden. It targets the standard single-battle controls; more complex prompts such as move targets may still need a mouse or keyboard.

The gamepad extension runs in desktop Chrome on the computer with the controller. Phone access to the server uses the same public URL, but mobile Chrome does not load this desktop extension.

The original project is licensed under [GPL-3.0](LICENSE); this improvement remains under that license.
