# Theme switcher

Five animated paintings as backgrounds for the Claude desktop app's Code tab, and a panel to switch between them at once.

| Theme | After |
|---|---|
| Evening snow | Hiroshige, "Evening Snow at Uchikawa" |
| Cypresses at evening | Van Gogh, "Cypresses" (1889), in thick wavy strokes |
| Cypresses by day | Van Gogh, "Cypresses" (1889), in bright dabs |
| Red Fuji | Hokusai, "Fine Wind, Clear Morning" |
| The ship | Amadeo de Souza-Cardoso, a ship at sea, in cubist planes |

All five paintings are in the public domain. The backgrounds are vector redrawings, animated on the graphics card.

## Install

You need the Claude desktop app with Claude Code 2.1.326 or later (type `/status` in a Code session to check), and the `claude` command in a terminal.

    claude plugin marketplace add THEschildkrote/theme-switcher
    claude plugin install theme-switcher@theme-switcher

Restart the app and open a new Code session. The Themes panel opens beside the chat; press a button to change the background. Default gives Claude's own look back. Your pick is kept for new sessions. Close the panel with its own mark and bring it back with `/themes`.

To get a newer version later: `claude plugin update theme-switcher@theme-switcher`, then restart the app.

## Notes

- Only local Code sessions on the desktop show the moving picture. The phone app gets the still painting. The terminal shows none.
- If you see one solid color, turn on Windows Settings > Personalization > Colors > Transparency effects (on a Mac, turn off Reduce transparency), then restart the app.
- Don't turn on this and another theme plugin together: each replaces the other's background.
