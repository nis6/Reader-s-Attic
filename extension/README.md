# Reader's Attic for Chrome

Save what you read to your Reader's Attic in one click.

- **Select text → right-click → "Save quote to Reader's Attic"**: the passage lands on your clippings wall as an index card, with a link back to the page.
- **Right-click a page or a link → "Save this article"**: it's pinned as a clipping with its headline and image.
- **Select a book title → right-click → "Add … to my shelf"**: it's matched on Google Books and joins your shelf as a new spine.
- **Click the icon** to add your thought before saving. **Alt+Shift+S** saves the selection (or the page) without opening anything.

## Install (developer mode, until it's on the Chrome Web Store)

1. Open `chrome://extensions` and switch on **Developer mode** (top right).
2. Click **Load unpacked** and choose this `extension` folder.
3. Pin the attic icon to the toolbar.

## How it works

The extension never handles your account or data. It opens a small window on your attic's `/save` page, where you're already signed in. The web app saves the item to your account, shows what it saved, and closes itself. That's why it needs so few permissions: `contextMenus`, `activeTab` (only the tab you click on), `scripting` (to read the selected text) and `storage` (to remember your attic's address).

Change the attic address under the extension's **Settings**, for example to test a deploy preview.
