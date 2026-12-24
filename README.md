# Second Shelf

**A local-first pantry rescue planner.** Track ingredients by their target dates, find meals you can make, and turn missing ingredients into a shopping list.

[Open Second Shelf](https://attacker2007.github.io/second-shelf/)

## Features

- Add, edit and remove ingredients with quantities, storage locations and target dates.
- Filter by date status or search your pantry.
- Browse eight recipes ranked by available ingredients and urgency.
- Mark a meal cooked to subtract ingredients from the oldest eligible stock first.
- Build a shopping list from recipe shortages.
- Export and restore a JSON backup of your pantry and shopping list.
- Responsive layout, keyboard accessible controls and original illustrations.

## Run locally

Open index.html in a modern browser, or serve the folder:

~~~powershell
py -m http.server 8000
~~~

Visit http://localhost:8000. No build step, dependencies, account or server are required.

## Data and safety

Data is stored in the browser's localStorage. It is specific to the browser and origin; export a backup before clearing browser data or moving devices. The initial pantry contains editable sample ingredients. Target dates are planning reminders, not food safety guarantees. Follow appropriate storage guidance and discard food that may be unsafe.

Recipe matching uses the built-in ingredient catalog and its listed units. Custom ingredients can be tracked but do not match catalog recipes. Oil, salt and pepper are assumed available.

## Publish

This repository is ready for GitHub Pages. In Settings → Pages, select Deploy from a branch, then main and / (root). The site uses relative paths and works under a repository subdirectory.

## Files

- index.html — application shell
- styles.css — responsive visual system
- app.js — pantry, recipe matching, shopping and backup logic
- shelf-art.svg and favicon.svg — original vector artwork

## License

MIT. Built by [attacker2007](https://github.com/attacker2007).
