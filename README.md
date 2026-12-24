# Sunpatch Studio

**Find the bright spot.** Sunpatch Studio is a local first daylight planner for indoor plants. Map the sun across your windows, compare potential direct exposure and plan plant placements through the seasons.

[Open Sunpatch Studio](https://attacker2007.github.io/sunpatch-studio/)

## Features

- Add windows with compass directions, horizon obstructions and upper shade cutoffs.
- Explore an interactive sun elevation chart with direct light bands and a solar time slider.
- Set latitude and date, or jump to either solstice to compare seasons.
- Maintain a plant roster with your own preferred exposure ranges and suggested window matches.
- Save plans in the browser and export or import JSON backups.
- Responsive layout, keyboard controls and original botanical illustrations.

## Run locally

Open index.html in a modern browser, or serve this directory:

~~~powershell
py -m http.server 8000
~~~

Visit http://localhost:8000. No build step or dependencies are required.

## Model and limitations

The model approximates solar declination and geometric exposure for vertical windows. Times are local apparent solar time, not civil clock time. The calculation uses latitude and date; it does not model clouds, glazing, room depth, or complex shade. Direct sun hours do not measure indirect light or plant health. Check actual conditions and the needs of your plants.

Data lives in browser localStorage and is specific to the browser and origin. Export a backup before clearing browser data or moving devices.

## GitHub Pages

In Settings → Pages, choose Deploy from a branch, then main and / (root). All asset paths are relative.

## License

MIT. Built by [attacker2007](https://github.com/attacker2007).
