# Activate Latvian price reports

The app already works with a dated e-shop sample. Public CSP access in this checkout is initially empty. These steps require approved SFTP access and a private machine with the registered outbound IPv4. No paid hosting or account is provisioned by this project. Check actual free-plan limits before enabling a cloud job.

## 1. Confirm the transport with CSP

Use the [CSP request form](https://www.csp.gov.lv/lv/informacijas-pakalpojumi) and your official e-address. The form supplied for this project specifies SSH-2, a 521-bit ECDSA client key, public source IP and a ten-day SFTP retention period. Use the same personal Linux or WSL environment that will later run the importer. Keep it online during scheduled runs. Disconnect any VPN that might change the egress IP and check that SFTP will follow the same route. A public IP lookup cannot prove an address is fixed or dedicated.

From the project directory, with Python 3.11+, OpenSSH client, Git, flock and time zone data installed, run the following as your regular user.

```sh
python3 server/prepare_csp.py
```

The first run contacts [ipify](https://www.ipify.org/) over HTTPS to display the observed IPv4 and prints a follow-up command. It does not create keys. Ask your provider whether that IP is fixed for outbound traffic, and included in the existing tariff. Do not request a paid change. After confirmation, run the printed command on the same machine. If the IP differs the helper stops. Otherwise it creates or verifies a matching pair at `~/.ssh/tastybudget_csp` using [OpenSSH](https://man.openbsd.org/ssh-keygen.1). Enter the passphrase locally. The two public values appear under the matching Latvian field labels. The helper does not log in, send the form or set up automatic publication.

Suggested purpose in Latvian, if requested by CSP

> Lūdzu nodrošināt piekļuvi pārtikas preču cenu datiem saskaņā ar Ministru kabineta noteikumu Nr. 508 2. pielikumu. Datus izmantošu rīkā tastybudget, lai patērētāji varētu bez maksas un bez reģistrācijas salīdzināt preču cenas un aprēķināt iepirkumu groza izmaksas. Lūdzu norādīt SFTP pieslēguma parametrus, servera publiskās atslēgas nospiedumu, datņu formātu un piegādes laiku.

Submit only the public key line and confirmed outbound IP. Keep the private key on that host. Use a protected SSH agent for an encrypted private key. Ask CSP to confirm the server host key fingerprint in a separate trusted channel, the account, port, specific directory, filenames, compression, charset and one example of a daily price file. Record the verified server key in a dedicated known-hosts file. The program refuses first-use trust. [OpenSSH SFTP](https://man.openbsd.org/sftp) describes batch mode.

## 2. Validate a local sample before scheduling

Only process [Annex 2 retail prices](https://likumi.lv/ta/id/362598). Never ingest scanner transactions from Annex 3. Use a private checkout on the import host and keep raw files, generated SQL, environment, keys and tokens outside any served directory. These examples assume Linux, Python 3.11+, timezone data and OpenSSH.

```sh
export TB_PRIVATE_DIR="$HOME/.local/share/tastybudget"
mkdir -p "$TB_PRIVATE_DIR"
chmod 700 "$TB_PRIVATE_DIR"
python3 server/import_prices.py "$TB_PRIVATE_DIR"/inbox/*.csv \
  --output "$TB_PRIVATE_DIR/lv.json" --sql "$TB_PRIVATE_DIR/publish.sql"
```

The importer accepts UTF-8 CSV or TSV (plain, gzip or a ZIP of tables), including BOM, semicolons, comma decimals and repeated base/loyalty headers. It filters to the Riga date. Use `--day YYYY-MM-DD` with a separate output for historical validation. These are adapters to the published field specification. CSP’s actual file envelope and merchant-specific headers still need checking against the first delivery. Unknown columns, conflicting rows, bad values, or a missing date stop publication. Specify `--expect Rimi --expect Maxima --expect Lidl` after confirming the files that constitute a complete delivery.

Review the count of mapped products and source records. Resolve retailer-specific fields through [mapping.json](../server/mapping.json), or pass a private file via `--mapping`. Examples below are placeholders.

- `aliases` maps an actual uppercase heading to its Annex 2 name. The second occurrence of each repeated price header is the loyalty value.
- `products` maps `Retailer|GTIN` to an object such as `{"id":"milk"}`. Keep leading zeroes. A verified loose product quoted per kg can use `{"id":"potato","loose":true}`. An item without a barcode uses its exact original name in place of the GTIN. `names` is a small, case-folded exact-match fallback. Do not assign arbitrary flavour variants or incompatible units.
- `locations` maps `Retailer|VEIKALA_TIPS|PIEEJAMIBA` to an array of verified branch labels. A restricted quote requires an exact branch selection. Empty availability supplies no stock guarantee.
- `promotions` maps reviewed conditions to `public` or `card`. Without confirmed inclusive start/end dates the base or eligible card price remains. Multibuy and other unreviewed deals are shown for inspection only.

Unmapped items remain available for free product comparison. Only eligible, same-day, matched products enter the official basket. Personal quotes can fill gaps with explicit opt-in. If the file format changes, adapt the importer, retest and compare a representative set of source rows before resuming imports.

## 3. Choose a publication method

**Static** — For a one-day trial, review the generated public JSON, then publish only that file at `data/lv.json` through the existing GitHub Pages project. Do not commit inbox files or credentials. The frontend fetches this file separately from its offline shell.

**Daily API** — Use an existing Cloudflare Workers Free account, D1 and a trusted, fixed-egress host. Ensure [D1 limits](https://developers.cloudflare.com/d1/platform/limits/), [D1 pricing](https://developers.cloudflare.com/d1/platform/pricing/) and [Worker limits](https://developers.cloudflare.com/workers/platform/pricing/) fit your volume. Install a supported Wrangler CLI on the private host. Use a scoped account token in a secret manager or interactive login. From the repository root run the following, skipping database creation if it exists.

```sh
cd server
wrangler d1 create tastybudget-db
cp wrangler.toml.example wrangler.toml
# Set database_id to the assigned D1 ID, then run
wrangler d1 migrations apply tastybudget-db --remote
wrangler d1 execute tastybudget-db --remote --file "$TB_PRIVATE_DIR/publish.sql"
wrangler deploy
```

Verify the response at `https://<worker-host>/v1/lv/prices` against your reviewed JSON. Set `priceURL` in [settings.js](../settings.js) to this public URL and bump the shell cache version in [sw.js](../sw.js). Deploy the frontend. The public endpoint accepts only GET and HEAD. It serves a single latest snapshot, not an archive, with no account, token or payment required. D1 stores versioned text chunks and a manifest. A failed transfer must not expose a half-written batch. Keep a single writer.

## 4. Review the first delivery on the approved host

Use a private Linux host with Python 3.11+, Git, OpenSSH, IANA time zone data and util-linux. The host must have the registered outgoing address and be online at the scheduled time. No SFTP credentials belong in the static site. Start in the repository root.

```sh
umask 077
mkdir -p "$HOME/.config/tastybudget"
cp -n server/csp.env.example "$HOME/.config/tastybudget/csp.env"
chmod 600 "$HOME/.config/tastybudget/csp.env"
```

Edit your own configuration copy. Use the actual host, user, port, verified host keys and confirmed Annex 2 pattern. Keep `TB_PUBLISH='review'` for initial runs. A pattern can use `{date}` or `{yyyymmdd}` for the Riga date. Only one trusted remote pattern is accepted per run. Do not mix in scanner data. Run the following.

```sh
sh server/run.sh
python3 -m json.tool "$HOME/.local/share/tastybudget/review.private.json" | less
```

No files are published in review mode. Check each retailer's counts, dates, GTINs, unit prices, locations, offers and ingredient matches against the delivery. Unknown SKUs, branches and conditions appear in the private review file as mapping aids. Copy approved entries into a private copy of `mapping.json` and set `TB_MAPPING` to its absolute path. An inconsistent unit price beyond one cent is flagged for review and excluded from the shopping calculation. Re-run review after mapping. Uncompressed input is limited to 96 MiB and the public snapshot to 16 MB for automatic publication.

## 5. Turn on the selected publisher

Configure `TB_EXPECT` with the space-separated confirmed store names, for example `Rimi Maxima Lidl` if all three are in the delivery. Set `TB_MIN_ROWS` to the minimum acceptable row count per expected retailer, based on reviewed files. Do not set these from the example alone. An incomplete file can still pass a count threshold, so monitor results.

- For the existing site, choose `TB_PUBLISH='pages'` only if public Git history of past prices is acceptable. The service account needs noninteractive Git HTTPS access restricted to the tastybudget repository, with content write permission. Use a secure Git credential helper on the approved host. The publisher builds a temporary tree from the latest main, changes only `data/lv.json`, skips unchanged deliveries and uses a normal fast-forward push. It cannot replace concurrent work. Do not store tokens in remote URLs or the config file.
- For a rolling snapshot, choose `TB_PUBLISH='d1'` after completing section 3. The runner needs a scoped D1 write token and Wrangler. This path avoids daily Git history. Keep one writer active per database.

Run `sh server/run.sh` again. Once Pages has built or the Worker cache has expired, verify that the public response equals the validated local snapshot.

```sh
python3 server/check_feed.py "$HOME/.local/share/tastybudget/lv.json"
# For D1, append --url https://<worker-host>/v1/lv/prices
```

Open [CSP prices](https://romanmamrukov.github.io/tastybudget/#prices-csp) to check the day, source rows, unit rates and coverage. Test one product with and without a loyalty card and one branch-limited offer. In the shopping list use **Change stores and prices** to switch an existing menu to the official source. Personal prices require explicit opt-in to supplement CSP.

Schedule the runner on the approved host after the confirmed delivery time. An example cron configuration for a host set to Europe/Riga, with illustrative times, follows. Replace the checkout path, use the correct PATH for your tools and make the credential helper or agent available to the job.

```cron
15 9 * * * cd /opt/tastybudget && sh server/run.sh
45 9 * * * cd /opt/tastybudget && python3 server/check_feed.py "$HOME/.local/share/tastybudget/lv.json"
```

Monitor both exit codes. Retry on missing deliveries and investigate mapping or format errors before trying to publish again. To stop automated writes, disable the schedule and set `TB_PUBLISH='review'`. No host or schedule has been configured by this repository.
