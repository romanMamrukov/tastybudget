# Activate Latvian price reports

The app already works with a dated e-shop sample. Public CSP access in this checkout is initially empty. These steps require approved SFTP access and a private machine with the registered outbound IPv4. No paid hosting or account is provisioned by this project. Check actual free-plan limits before enabling a cloud job.

## 1. Confirm the transport with CSP

Use the [CSP request form](https://www.csp.gov.lv/lv/informacijas-pakalpojumi) and your official e-address. The form supplied for this project specifies SSH-2, a 521-bit ECDSA client key, public source IP and a ten-day SFTP retention period. On the machine that will make the connection, create a dedicated key if needed.

```sh
umask 077
mkdir -p "$HOME/.ssh"
ssh-keygen -t ecdsa -b 521 -f "$HOME/.ssh/tastybudget_csp" -C tastybudget-csp
cat "$HOME/.ssh/tastybudget_csp.pub"
```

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

The importer currently accepts UTF-8 CSV or TSV, including BOM, semicolons, comma decimals and repeated base/loyalty headers. It filters to the Riga date. Use `--day YYYY-MM-DD` with a separate output for historical validation. These are adapters to the published field specification. CSP’s actual file envelope and merchant-specific headers still need checking against the first delivery. Unknown columns, conflicting rows, bad values, or a missing date stop publication. Specify `--expect Rimi --expect Maxima --expect Lidl` after confirming the files that constitute a complete delivery.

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

## 4. Automate only after the first validated import

Provide the following values to your private runner. Replace the pattern with the confirmed Annex 2 filename pattern. The runner accepts a single safe glob, snapshots one day at a time and removes its temporary downloads. Use an agent or an OS-managed service with narrowly scoped credentials. Never commit the environment.

```sh
export CSP_HOST='REPLACE'
export CSP_USER='REPLACE'
export CSP_PORT='22'
export CSP_PATTERN='REPLACE-*.csv'
export CSP_KEY="$HOME/.ssh/tastybudget_csp"
export CSP_KNOWN_HOSTS="$HOME/.ssh/csp_known_hosts"
export TB_PRIVATE_DIR="$HOME/.local/share/tastybudget"
sh server/sync.sh --expect Rimi --expect Maxima --expect Lidl
```

Schedule that command with the same environment after the confirmed delivery time in Europe/Riga. Check its exit status, row and mapping counts, latest date and source coverage. Retry a missed delivery later the same day. The D1 path uses [Wrangler file imports](https://developers.cloudflare.com/d1/cli-commands/). It needs a D1 write token on the runner only. If a day is missed, old prices remain labelled as historical and cannot enter a current CSP basket. To revert to static hosting, restore the relative URL, bump the shell version and redeploy. Keep consumer price access free.
