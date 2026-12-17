## Automatically Reveal Active File

This plugin will automatically reveal the active file in the navigation when you open a file.

## Installing the plugin

This plugin can be installed in the `Third-party plugin` tab in Obsidian settings.

After installation you will have to enable it.

## About this fork

This is a fork of [shichongrui/obsidian-reveal-active-file](https://github.com/shichongrui/obsidian-reveal-active-file) with two changes:

- **Works with Obsidian 1.15+.** The original build targets ES5, so the plugin class calls the `Plugin` constructor without `new` and fails to load with `TypeError: Class constructor … cannot be invoked without 'new'`. The TypeScript target is now ES2018.
- **Centers the revealed file.** After revealing, the file explorer scrolls so the active file sits in the middle instead of at the bottom edge.

Event handlers are now registered with `registerEvent`, so they are removed when the plugin is disabled.

### Manual installation

Run `npm install && npm run build`, then copy `main.js` and `manifest.json` into `<vault>/.obsidian/plugins/obsidian-reveal-active-file/` and enable the plugin under *Community plugins*.
