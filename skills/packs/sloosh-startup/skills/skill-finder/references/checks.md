# Checks before you recommend a skill

| Check | Good | Think twice | Stop |
|---|---|---|---|
| Who made it | The maker of the product, or a person with a record | A new account with one repository | A copy of someone else's work under a new name |
| Licence | MIT, Apache 2.0 or similar, in the file | None. Tell the user it is unclear | Forbids what the user wants to do |
| Files | Markdown only | Scripts you can read | Hidden, packed or encoded code |
| Reach | Nothing | Calls a service you can name | Sends files or chat to an address it does not explain |
| Access | Read and write in the project | Runs commands | Wants everything allowed, or a key in the chat |
| Setup | Nothing | Installs a known package | Pipes a download into a shell |
| Freshness | Changed this year | Older, still fits | Names tools that no longer exist |
| Fit | One clear job | Half of it overlaps with a skill you have | Same job as an installed skill |

## Reading an audit

skills.sh shows audits from several providers, and they disagree. Read the reason, not the colour. "Contains a script" is a fact to check. "Fetches and runs remote code" is a reason to stop. A failure you cannot explain counts as a stop. No audit means nobody looked. It does not mean safe.

Installs, stars and rank break a tie between two you have already read. They never replace reading.

## The install line

```
npx skills@1.7.2 add <owner>/<repo>#<full commit id> --skill <name> -a <app>
```

This form is for version 1.7.2, the one this repository's README uses. Newer versions pin with @ instead of #, so check the help for any other version. After the install, compare the files with the commit you read.

When an assistant runs this tool, it installs without asking again. The user's yes in the chat is the only gate. The tool is made by a third party. It sends the repository and skill names to skills.sh, unless DISABLE_TELEMETRY=1 is set. Read the audit on the skill's skills.sh page yourself.
