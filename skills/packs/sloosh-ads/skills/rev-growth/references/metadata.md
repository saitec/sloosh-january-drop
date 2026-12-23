# Tagging the docs you write

Other agents find research by searching the Warehouse, so tag every report the same way the collected items are tagged.

## Where

- Folder: Growth research, then the brand, then Reports. Find its id by opening the brand's folder with `memory_list_folders`.
- Kind doc, format md. Pass the workspace id from `memory_preflight`.

## Titles

- "Customer path: <Brand>"
- "Growth playbook: <Brand>"
- "Content report: <Brand>"
- On a re-run, keep the title and save a new version, with a change note that names what is new.
- Keep these titles: the brand's full teardown page on Sloosh finds the three reports by them and shows them first.

## Tags

Use all that apply:

- `brand:<slug>`: the brand's name in lowercase with hyphens.
- `competitor` or `own-brand`.
- `market:<cc>`: the two-letter market code in lowercase.
- `report:path`, `report:playbook` or `report:content`.
- `platform:<p>` for each channel the report covers: instagram, tiktok, youtube, x, linkedin, meta-ads, google-ads.
- `rev-growth`, and `growth-research`.

## Source

Set source.externalId to `growth:<domain>:report:<kind>`, such as `growth:glossier.com:report:playbook`, so a re-run finds the same doc.

## Body

- Start with one line: the brand, the market, when the data was pulled, and the steps it covers.
- Then a line for agents: "Use this for: <what it is good for, such as ad hooks, flat-lay references, posting rhythm>."
- Then the report.

## Finding research later

A later chat that writes hooks, picks a reference or plans content for the same brand or category should call `memory_search` with the brand tag, or with words such as the product, the category and "growth playbook", before it writes anything, and say which report or saved item it used.
