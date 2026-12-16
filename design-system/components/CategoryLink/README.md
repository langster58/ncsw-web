# CategoryLink

An inline link coloured by the category of the thing it opens, with a preview card on hover and focus.

- Colour: the category token (`cat-source` … `cat-amp`); navigation links (car, trim, system) in `ink`.
- Dotted underline, offset 3px. Never solid, never bold.
- Preview card (300px, 1px `grey-300` border, one soft shadow): category name in its colour + size letter in mono, a rule in the category colour; the line item in SF Pro Semibold 16px; two or three sentences in SF Pro Light 14px; one "Full page" link (same tab).
- Opens on mouseenter and focus, closes 180ms after leave/blur, stays open while hovered. Flips above the link if it would run off the bottom.
- The consumer provides the category, size letter, title, sentences and URL for every linked thing.
