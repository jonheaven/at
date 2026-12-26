# @ — Dogecoin Handles

**Version:** v1.8 — v1.1 handles unchanged  
**Ordering:** commit-first — the DNS §5.7 key, no activation height  
**Status:** Normative. dogex, doginals.lol, and Wow implement this document; they do not define it. A change may add characters, clarify, or remove only what a later version added. It MUST NOT turn a confirmed v1.1 register into a missed claim, or a missed claim into the winner. v1.2 only admitted handles v1.1 rejected. v1.3 rejects some of those v1.2-only handles (§6 items 6 to 8) and nothing v1.1 accepted. Every v1.1 canonical handle is still that same string.  
**Last Updated:** 2026-12-25  
**Chain:** Dogecoin  
**Protocol Marker:** plain `@` + localpart (preferred) · JSON `"p": "at"` — and nothing else  
**Public copy:** <https://github.com/jonheaven/at>

---

## 0. Settled questions (read this first)

Every indexer and every names site that follows this table gets the same owner for every handle. The rest of the document says *how*. This table says *what*.

| Question | Answer |
| --- | --- |
| What is the normal mint? | The plain-text body `@jon`. Wallets and mint pages SHOULD write this form (§5.1). |
| Is the JSON register still valid? | Yes, forever. `{"p":"at","op":"reg","name":"jon"}` registers `@jon` with the same rank as the plain body. Inscriptions already confirmed this way keep their rank. Use JSON only to set records in the same inscription. |
| What is the JSON marker? | `"p": "at"`, compared ASCII case-insensitively (`"AT"` counts). The two letters `a` `t`. |
| Is `"p": "@"` a marker? | **No.** `"p":"@"`, `"p":"handle"`, `"p":"at1"`, `"p":"@at"` and every other value are not this protocol. Indexers MUST ignore them. The `@` spelling already belongs to the plain body. A second JSON spelling would split indexers that forget it. |
| Does content type matter? | No. Indexers classify the body bytes only (§5). `text/plain` is what wallets SHOULD write. |
| Who wins a contested handle? | The lowest DNS §5.7 priority key (§5.6). Every indexer computes that key, including one replaying history. |
| Who owns it? | Whoever can spend the output that holds the register inscription. |
| Where does a payment to `@jon` go? | The current holder’s `address` record if they set one, otherwise the owner address (§8). If no address holds it (burned), nowhere. |
| Do records survive a sale? | **No.** When the register output moves to a different owner, every record resets to empty (§5.3). A buyer never inherits the seller’s pay-to. |
| Which characters work? | Letters of any script, numbers, `_`, currency signs, emoji, flags, and the Unicode 18 emoji pictures, 1 to 15 of them. Japanese, Korean and Chinese handles work, and so does Latin beside Han (`@jo犬n`, `@김jon`). Nothing that draws nothing, no Latin mixed with Cyrillic or Greek, no invented emoji (§6). A handle already held is never taken away (§6 item 9). |
| I have many addresses. Which one is `@jon`? | The one holding the inscription is the owner. Point payments at any other address with an `address` record. Reverse lookup (address → handle) only answers for the holding address (§7.1). |
| Expiry, rent, reserved names? | None. |

---

## 1. Introduction

An @ handle is a short name you can hold, such as `@jon`. It is a Doginals inscription. The winner is the register with the lowest priority key (§5.6): a reveal whose commit landed at most 30 blocks earlier can beat a reveal that confirmed first. The holder of that inscription output is the owner. Spending the output transfers the handle.

The normal mint is plain text. The inscription body **is** `@jon`. A later `op:"config"` from that holder sets a pay-to address, a site, or a bio. The config is not a second handle.

This is a sibling of DNS, not a namespace inside it, and not a mode of Ð𝕏.

- **DNS** registers `label.namespace` (`jon.doge`). The grammar requires one dot and rejects `@`. `jon.at` is a DNS name. It is a different string from `@jon`.
- **Ð𝕏** binds an X username to a Dogecoin address with an OP_RETURN `DX` claim and a public post. The bind is not an inscription you can sell. Revoke frees it. It does not prove you hold `@jon`, and holding `@jon` does not prove the X account.
- **ÐN05** is `local@domain` for Nostr. The `@` sits in the middle. A leading `@` with no dot is not ÐN05.

Bitcoin already has name inscriptions and a few `@` products. The ones worth copying are the ones where the chain is the whole registry:

| Bitcoin thing | What it actually is | Use it? |
| --- | --- | --- |
| [Sats Names](https://docs.satsnames.org/) (`.sats`) | JSON `{"p":"sns","op":"reg","name":"…" }` on an ordinal. First inscription wins. The sat is the name. No DAO, no rent, no token. | Yes — this is the ancestor of DNS and of this spec. |
| Plain-text `.sat` | Body is `name.sat`, `text/plain` only. First inscription wins. | Yes — the plain-text mint here is this idea, with `@jon` instead of a dotted suffix. |
| [@bitcoin / Spaces](https://atbitcoin.com/) | Handle tied to a UTXO plus a certificate and signature scheme (`bob@bitcoin`). | No — a second credential format. The inscription output is already the credential. |
| HNDL | Real ownership on a Rootstock contract. The Bitcoin inscription is a placeholder that dies if the sidechain handle expires. | No — a company registry with an L1 sticker. |
| BNRP | A resolver that reads names. It does not issue them. | The shape of `/api/at/*` only. dogex reads. It does not grant handles. |

Marketplaces on Bitcoin (Gamma, Magic Eden, and the rest) do not have a handle opcode. They trade the inscription with a PSBT. A Dogecoin handle marketplace is the same: list that inscription. ÐMP already does that. This spec adds no order format.

No address is assigned a handle by this document. There is no reserved list and no premine. `@jon` belongs to whoever’s valid inscription ranks first, including one that was already confirmed before this file existed.

---

## 2. Status and Scope

- **Status:** v1.8, normative (v1.1 handles unchanged — see the header)
- **In scope:** Handle grammar, exact plain-text register, JSON register / config / primary, FCFS, transfer-by-output, indexer API, wallet resolution against Ð𝕏
- **Out of scope:** ICANN, trademark, yearly rent, proving you control an X or Nostr account, OP_RETURN handles, a new marketplace wire
- **Compatibility:** DNS, Ð𝕏, and ÐN05 keep their bytes unchanged. An indexer that implements this spec MUST NOT write those protocols’ rows from an `@` body, and MUST NOT write an @ row from their bodies.

---

## 3. Terminology

- **Handle:** canonical `@` plus a localpart. Example: `@jon`.
- **Localpart:** the characters after `@`. 1 to 15 characters. A character is `a-z`, `0-9`, `_`, one Extended_Pictographic scalar, or one flag (two regional indicators). Examples: `jon`, `jon🐕`, `🇺🇸`.
- **Register inscription:** the FCFS inscription that created the handle. Its output **is** the handle.
- **Owner:** the address that can spend that output.
- **Config:** a later inscription from the current owner. It updates records. It is not the handle.
- **Primary:** the one handle an address chooses to wear, among those it holds.
- **Missed claim:** a later valid register of a handle that was already taken. It is not the handle.

---

## 4. Design Goals

### Goals

- `@jon` is something you hold, sell, and gift, the same way as a Doginal.
- The artifact is the string. Plain text is enough. JSON is only for records.
- First valid inscription wins. Fee is the only rate limit.
- Any indexer can recompute every handle from Dogecoin blocks alone.
- The string `@jon` cannot be a DNS name or a Ð𝕏 bind by accident.

### Non-Goals

- Rent, expiry, or a revoke opcode. Sending the output to an address you do not control is how a handle leaves you. The protocol does not burn it back to “available.”
- A start height that ignores older exact `@jon` inscriptions. That would be a premine.
- Verifying social accounts. That stays Ð𝕏 and ÐN05.
- Spaces, hyphens, or dotted names inside the handle. Hyphen belongs to DNS labels. Dot belongs to DNS names. A flag, a ZWJ picture, a skin-tone emoji, a keycap, and a subdivision flag are each one character.

---

## 5. Envelope

A handle exists only as the **body of an `ord` inscription**. Indexers MUST NOT consult the content type. Classification uses the body bytes only: a body that is the JSON object below counts even when the type is `text/plain`, and a body that is exactly `@jon` counts whatever the type says, or when there is no type at all. Wallets SHOULD write `text/plain` for the plain mint and `application/json` for JSON.

One transaction can hold one `@` inscription, in the one place DNS §5.0 (“What an indexer looks at”) describes: whole, in `vin[0].scriptSig`, made of short pushes only, opened by `ord`. A `dog` marker, a witness, another input or a later transaction is not looked at. Its id is `<reveal-txid>i0`.

The first Doginal is above block 4,600,000. An indexer MAY start scanning there. That floor is not an activation height. It skips nothing that could be a handle.

The carrier is DNS §5.0, unchanged: P2SH commit, then one push-only reveal, envelope pushes in `vin[0].scriptSig`, inscription id `<reveal-txid>i0`. One reveal, one handle. As in DNS, the whole body MUST be in that one transaction: indexers MUST ignore a register, config or primary that a later transaction finishes. The reference output value is 100000 koinu. Wallets MUST use the committed redeem for anything that writes records, and SHOULD use it for every handle, so a relayer cannot swap the body (DNS §5.8). Broadcast commit, then reveal, through command.dog to Dogecoin Core. A public-relay txid that Core never returns is not a mint.

Worked plain-text registration of `@jon` (envelope pushes only):

```text
03 6f7264
51
0a 746578742f706c61696e
00
04 406a6f6e
```

That is `ord`, parts `1`, `text/plain`, countdown `0`, body `@jon` (`40 6a 6f 6e`).

Indexers MUST ignore:

| What was broadcast | Why it is not a handle |
| --- | --- |
| OP_RETURN, including `AT1\|reg\|@jon\|<address>` | No inscription body. |
| The JSON in §5.2 or §5.3 placed in an OP_RETURN | JSON counts only as inscription content. |
| `OP_FALSE OP_IF "ord" …` in a legacy scriptSig | Core rejects it. |
| A DNS body (`jon.doge`, or `p:"dns"`) | DNS. |
| A Ð𝕏 body (`p:"dx"`, or OP_RETURN `DX`) | Ð𝕏. |
| `op:"transfer"`, `op:"renew"`, `op:"revoke"` | Undefined here. Ignore. Revoke is a Ð𝕏 op, not a handle op. |

### 5.1 Plain text (normal mint)

UTF-8. Reject invalid UTF-8. Strip one leading U+FEFF. If the trimmed body starts with `{`, it is JSON (§5.2–§5.4), not plain text.

Otherwise remove one trailing `\n` or `\r\n` if present. The remainder MUST contain no whitespace. Fullwidth-fold (U+FF01..U+FF5E → the ASCII character 0x21..0x7E), ASCII-lowercase, strip U+FE0E and U+FE0F, then accept the body when it is a handle under §6. Stored form is `@jon`, `@jon🐕`, or `@🇺🇸`. `@Jon🐕` and `@jon🐕` plus a variation selector are `@jon🐕`.

Anything else is not a register. In particular, indexers MUST ignore:

- `jon` (no `@` — a bare word would swallow ordinary text inscriptions)
- `@jon is taken` (a second token)
- a paragraph that contains `@jon`
- `@jon.doge` (a dot)
- `@` alone, `@jon-heaven` (a hyphen), more than 15 characters
- a lone regional indicator, or a ZWJ, skin tone, keycap mark, or tag that is not part of one picture
- more than one line

The strict body is deliberate. DNS may ignore trailing tokens because `something.doge` rarely opens a sentence. `@` opens mentions constantly. A loose match would turn posts into squat inscriptions.

### 5.2 JSON register

```json
{
  "p": "at",
  "op": "register",
  "name": "@jon",
  "address": "D...",
  "url": "https://example.com",
  "site": "<inscription_id>",
  "avatar": "<inscription_id>",
  "content": "hello from chain",
  "cname": "@jonsite"
}
```

Required: `p` = `"at"`, `op` = `"register"` or `"reg"`, `name` a handle under §6. `name` MAY omit the leading `@` (`"jon"`). The stored handle still has it. All record fields are optional. Omit `address` unless the minter is setting a pay-to that can differ from the holder.

`rev` is an alias of `address`. `relay` is an alias of `site`. `website` is an alias of `url`. `insc` / `html` are aliases of `site`. Trailing commas, limits, `p` and `op` are read as DNS §5.2 says. An `op` that is not text makes the body nothing.

`p` MUST be a JSON string equal to `at` under ASCII case folding. Any other value, a non-string, or a missing `p` is not this protocol, even if `name` looks like `@jon`. In particular `"p":"@"` is not a marker (§0).

A key that appears twice takes its last value, the way `JSON.parse`, `serde_json`, and Python `json` already behave. `{"p":"dns","p":"at",…}` is an @ body. Indexers MUST NOT reject a body for duplicate keys. Aliases have the order of DNS §5.2.

Wallets SHOULD mint the plain body (§5.1). The JSON register is for a minter who wants records in the same inscription. It ranks exactly like the plain body.

A JSON register MAY carry `"bitworkc"` and `"bitworkr"` with the same meaning as DNS §5.7. A claim the txid does not meet voids the register.

### 5.3 JSON config

```json
{
  "p": "at",
  "op": "config",
  "name": "@jon",
  "url": "https://example.com",
  "content": "updated bio"
}
```

`op` MAY be `"update"` or `"upd"`. The config inscription is not the handle and does not transfer it.

Record fields MAY sit inside a `config` object. A top-level key wins when both are present. A body with `p:"at"`, a valid `name`, and no `op` is a config when it writes at least one valid record, and nothing when it does not. It is never a registration.

Omitted keys do not clear. `""` clears a scalar. `addresses: []` clears extra pay-tos. `txt: null` clears the TXT map. A TXT value of `""` deletes that key.

A config counts only when the handle already exists and the config inscription’s owner is the holder **after every spend in that same transaction has been applied**. A config that rides with a transfer does not stick to the new owner unless its output pays that owner too.

The holder’s own key MUST also have signed the reveal: DNS §5.8, unchanged, with its block: **from block 6,550,000 records need the committed lock**. It applies to configs, primaries (§5.4) and the records inside a JSON register (§5.2). An inscription somebody else sends to the holder never changes a record.

**Records belong to a holding, not to the handle.** When the register output moves and the address that can spend it changes (a sale, a gift, a move to another address in the same wallet, or a burn), every record resets to empty, including any records set by a JSON register. A move that pays the same address keeps them. The new holder writes their own config. This keeps a seller’s `address` record from receiving the buyer’s payments.

### 5.4 Primary

```json
{ "p": "at", "op": "primary", "name": "@jon" }
```

It counts only when `name` is already registered, the inscription owner is the current holder, and it is the latest such inscription from that holder. `{"p":"at","op":"primary","name":""}` clears it, and nothing else does: with a missing name, or any that is not a handle, the body is ignored. Sending the handle away clears it for the previous holder. The new holder does not inherit it, and it does not come back when the handle does.

One address has at most one @ primary. That slot is not the DNS primary. An address may wear `@jon` and `jon.doge` at the same time.

### 5.5 Transfer

There is no transfer opcode. Spend the register output. Where the handle goes, and who owns it there, is DNS §5.4: first in, first out, with the values of the coins in front of it. An indexer that cannot tell where it went answers with no owner, never with the seller.

### 5.6 Priority

Registers rank by the DNS §5.7 priority key, with the same window `W = 30`. Lower key wins. A committed reveal whose commit confirmed at most 30 blocks earlier ranks by `(commit_height, commit_tx_index, commit_vout)`. Every other register ranks by `(reveal_height, reveal_tx_index, 0)`.

A free handle is taken by the first register. A taken handle is displaced only while the existing row is still pending (tip has not passed `existing_key_height + W`) and the new key is lower. A final row is never displaced. Later valid registers are missed claims. A pending handle can be sold and still be lost, so marketplaces and wallets SHOULD NOT list, buy or pay one until it is final (DNS §5.7).

Configs and primaries use block order: lower height, then lower transaction index, then lower inscription index. They do not use the commit-first key.

Reorgs undo creates and undo displacements, the same way DNS does.

**One key for every indexer.** A "committed reveal" is one whose `vin[0]` carries the content-binding redeem (DNS §5.0) and spends a P2SH output. Its commit position is that output’s `(height, tx_index, vout)`. An indexer that replays history MUST keep the P2SH outputs of the last `W` blocks so it can rank committed reveals the same way a live indexer does. Ranking a replay by reveal height alone is not conformant: it disagrees with a live indexer whenever a committed reveal wins inside the window.

When a replay meets a row that a live indexer wrote from a **later** block, it applies the rule in block order: the earlier reveal is the incumbent, and the later one displaces it only under the rule above.

A JSON register that claims `bitworkc` or `bitworkr` the txid does not meet is void everywhere, including in a replay. It is not even a missed claim.

There is no activation height. An exact `@jon` inscription from before this spec was published is a register if it matches §5.1 or §5.2.

---

## 6. Handle rules

Indexers MUST:

1. Fullwidth-fold, then ASCII-lowercase. Do not fold one emoji into another. `🐕` and `🐶` are different handles. Do not Unicode-casefold. `Ⓜ` stays `Ⓜ`. `Ð` stays `Ð` and `ð` stays `ð`. Neither one becomes `d`. This is final: a Unicode case fold changes with the Unicode version and the locale (Turkish `İ`, Greek final sigma, `ß`) and would merge `Ð` into `ð`, which this spec keeps apart on purpose. So `@Дима` and `@дима` are two handles. Indexers SHOULD report `caseTwin: true` on a handle whose Unicode simple-lowercase form equals another registered handle's, and wallets SHOULD warn before paying one that has a twin.
2. Take one leading `@`. On the JSON `name` field only, a missing `@` is inserted when the rest is a legal localpart. Plain text without `@` does not register.
3. Strip U+FE0E and U+FE0F. They are not characters and do not create a second handle.
4. Count characters, not bytes and not UTF-16 code units. Walk the remaining code points. Each of these is one character:
   - `a-z`, `0-9`, `_`.
   - Two regional indicators (U+1F1E6 through U+1F1FF), a flag. A lone indicator rejects the handle.
   - One Extended_Pictographic scalar from Unicode 18.0.0 `emoji-data.txt` (that property only). Not a regional indicator and not a skin-tone modifier.
   - That emoji plus one skin-tone modifier (U+1F3FB through U+1F3FF), when the emoji is an `Emoji_Modifier_Base` in the same file. The pair is one character. `@👍`, `@👍🏻`, and `@👍🏽` are different handles. A modifier on an emoji that does not take one, or a modifier alone, rejects the handle.
   - One ZWJ sequence that Unicode 18.0 lists as `RGI_Emoji_ZWJ_Sequence` (`emoji-zwj-sequences.txt`, variation selectors removed; the list ships as `data/rgi-zwj-18.0.txt`). The whole picture is one character. `@👨‍💻` is not `@👨` or `@💻`. `@👨🏻‍💻` is not `@👨‍💻`. The pirate flag is not `@🏴` or `@☠`. A ZWJ between two emoji that the list does not join (`🐕‍🍕`) rejects the handle. It would draw as two pictures on some screens and one on others, and the list is how every screen agrees.
   - One keycap: `0-9`, `#`, or `*`, plus U+20E3. `@0⃣` is one character and is not `@0`.
   - One tag sequence that Unicode 18.0 lists as `RGI_Emoji_Tag_Sequence` (England, Scotland, Wales; `data/rgi-tag-18.0.txt`). `@🏴󠁧󠁢󠁷󠁬󠁳󠁿` is one character and is not `@🏴`. Any other tag sequence, and a tag character anywhere else, rejects the handle.
   - One currency sign (general category `Sc`), including `$` and `₿`.
   - One letter (general category `L`), from a script that item 7 allows. `@Ðoge` is not `@doge`. `@犬jon`, `@jo犬n`, and `@jon犬` are handles. `@jonかぼす` is a handle.
   - One non-ASCII number (general category `N`). It is not folded onto `0-9`. `@١٩٩` and `@199` are different handles. A number from another script cannot sit beside letters of a different script (item 7), so `@jon١٩٩` is not a handle.
5. The localpart is 1 to 15 of those characters, mixed however the owner writes them, within the script rule in item 7. `@jon🐕` is 4. `@jon🇺🇸` is 4. `@jon👨‍💻` is 4. `@👨‍💻`, `@👍🏽`, `@0⃣`, and `@🏴󠁧󠁢󠁷󠁬󠁳󠁿` are 1. The pirate flag is 1. `@かぼす` is 3. Fifteen `🐕` is valid. Sixteen is not.
6. Reject, and do not index even as an extension:
   - a dot, a hyphen, a second `@`, whitespace, controls, and bidi and other invisible format characters
   - a ZWJ, skin-tone modifier, keycap mark, or tag character that is not inside one of the pictures above
   - a character with the Unicode `Default_Ignorable_Code_Point` property, apart from U+FE0E and U+FE0F (stripped in item 3) and the ZWJ and tag characters inside the pictures above. This is the Hangul fillers (U+115F, U+1160, U+3164, U+FFA0), the soft hyphen, the word joiner, and every other character that draws nothing. They are letters by category and would let `@jon` plus an invisible character pass as a second `@jon`.
   - an unassigned, private-use, surrogate, or noncharacter code point (Unicode 18.0)
   - a combining mark. Use the precomposed character (`ぼ`, not `ほ` plus a dakuten). The two spellings are not two handles for one letter.
7. **One script per handle, with the East Asian exception.** Look up each letter and each non-ASCII number in Unicode 18.0 `ScriptExtensions.txt`. The ASCII letters `a-z` are Latin. Ignore a character whose scripts are only Common or Inherited: `0-9`, `_`, emoji, currency signs, and the characters of the pictures above. Every remaining character MUST belong to one script set from this list:
   - a single script, any one (`@かぼす`, `@дима`, `@김치`, `@Ðoge`, `@jon`)
   - Latin, Han, Hiragana and Katakana together (`@jo犬n`, `@犬かぼす`, `@東京tower`)
   - Latin, Han and Bopomofo together
   - Latin, Han and Hangul together (`@김jon`, `@漢字김치`)

   A character belongs to a set when any script in its script extensions is in the set (`ー` belongs to Hiragana and Katakana both). A handle that mixes Latin with Cyrillic, Greek, Armenian, or any other script outside its set is not a handle: `@jоn` with a Cyrillic `о`, `@dоge`, `@ΝASA`. This is the Unicode security profile “Highly Restrictive” (UTS #39), and it is the same homoglyph control DNS applies to a name. It rejects only what v1.2 added: v1.1 handles are ASCII, emoji and flags, which this item never touches.
8. **A whole-script lookalike is a handle and carries a label.** `@оре` written entirely in Cyrillic passes item 7, because it is one script, and it is a different handle from `@ope`. Indexers MUST report `confusable: true` on a handle that has at least one non-ASCII letter and whose letters are all either ASCII letters or entries of the lookalike table `data/ascii-lookalikes.txt` in the DNS repo (the one table for DNS and @). Digits, underscore, emoji and currency signs are not letters here, so adding a 🐕 to `@оре` does not clear the label. The label never rejects and never changes the stored handle. Product UIs SHOULD warn before a payment to a `confusable` handle and SHOULD show the ASCII twin when one is registered.
9. **Nobody loses a handle they already hold.** A register whose reveal confirmed at or below block 6,494,599 is judged by v1.2 §6, not by items 6 (invisible, unassigned and private-use characters), 7, and the RGI lists of item 4. Every indexer response for such a handle that v1.3 would reject carries `grandfathered: true`. It keeps its owner and its rank, wallets MUST warn before paying it, and wallets SHOULD show its code points. From block 6,494,600 every register and every JSON `name` is judged by all of §6. This is the only height in this document, and it decides which character rules apply, not who wins: ordering is still §5.6 with no activation height.

Underscore is allowed, including in front, because that is the handle shape people already type. DNS forbids underscore. That difference is another reason the two indexes stay split. `@jon` and `jon.doge` can be held by different people. Neither blocks the other.

Nothing outside this list is a handle. An indexer MUST NOT publish a second registry of “extended” handles that this section rejects. Those inscriptions are not handles.

Length is the character count above, not the byte length. Indexers MAY report how many of each length are taken. That number is not a price.

No handle is reserved. Not `jon`, not `satoshi`, not `doge`, not `かぼす`.

---

## 7. Records

Record fields use DNS §7’s validation, with two substitutions:

- `name` and `cname` are handles (§6), not `label.namespace`. A `cname` of `jon.doge` is ignored.
- A `lightning` value of `user@host` is a record. Indexers MUST NOT treat record values as registrations.

| Field | Meaning |
| --- | --- |
| `address` | Pay-to. Not the owner, and not the primary. A mainnet address with a correct checksum; a mistyped one is ignored (DNS §7) |
| `url` | Starts with `http://` or `https://`, max 512 chars. Without one the value is ignored, not repaired (DNS §7) |
| `site` | Inscription id of on-chain content |
| `avatar` | Image inscription id or `https://` URL |
| `content` | Bio, max 280 characters, not bytes |
| `banner` | Profile background image: inscription id or `https://` URL, max 128 chars |
| `featured` | Up to 6 inscription ids shown first on a profile, in order. `[]` clears |
| `cname` | Another handle, whose site this one shows when it has none of its own. What a handle opens is DNS §7.3, unchanged. Never followed for payments |
| `nostr` | 64 hex or `npub1…` |
| `lightning` | `user@host` or `lnurl1…` |
| `addresses` | Up to 8 extra pay-tos |
| `txt` | Up to 8 keys, same limits as DNS |

The owner is always the inscription holder. `address` only changes where wallets send when someone types the handle.

### 7.1 Wallets with many addresses

An HD wallet has many receive addresses. The handle lives at exactly one of them: the address whose output holds the register inscription. That address is the **owner**.

- **Forward (handle → address).** To receive at a different address, such as your main receive address or a cold wallet, inscribe a config from the owner with `"address": "D…"`. Payments to `@jon` go there. The handle does not move. `addresses` adds up to 8 extra pay-tos for wallets that rotate.
- **Reverse (address → handle).** `primary` answers only for the owner address. An `address` record does not make that address show `@jon`. Anyone can write any address into their own record, so a reverse lookup that trusted it would let `@scammer` claim someone else’s address.
- **Moving the handle inside your wallet** changes the owner and resets records (§5.3). Set the `address` record again after a move, or keep the handle where it is and use the record instead.
- A wallet that shows "your handles" SHOULD ask `/api/at/address/:address` for every address it controls and merge the results.

Because the resolver returns one pay-to, a wallet that wants a fresh address per payment SHOULD rotate inside its own `addresses` list. Senders pay `payTo`.

---

## 8. Resolution against Ð𝕏

Wallets and pay pages MUST resolve the recipient `@jon` as follows:

1. Look up this index. If the handle is registered, the pay-to is the current holder’s `address` record when set, otherwise the owner of the register inscription. Show that Dogecoin address before the user approves. If no address can spend the register output (it was sent to an OP_RETURN or a script with no address), `payTo` is null and wallets MUST NOT pay. The handle stays registered. It never returns to available.
2. If it is not registered, stop. Do not substitute a Ð𝕏 bind, a DNS name, or a ÐN05 name.
3. A Ð𝕏 lookup (`GET /api/dx/handle/jon`) MAY be offered beside it, labeled as the X-account claim, and only when the user picks that row.

Owning the inscription does not verify the X account. A verified Ð𝕏 bind does not reserve the inscription and does not move it. Product copy that says “you own @jon” means the inscription. Copy that says “X @jon” means Ð𝕏.

Until `/api/at/resolve` is live, a wallet that already pays to a Ð𝕏 bind MUST keep calling that destination the X bind. It MUST NOT label that payment as settling an on-chain handle.

---

## 9. Indexer state

Separate from DNS column families and from the Ð𝕏 bind map.

For each handle:

- canonical `handle`
- register `inscription_id`, height, timestamp, sequence
- priority key and `pending` | `final` (DNS §5.7)
- records after the winning register and later configs from the current holder
- `owner` from the register inscription’s current output
- missed claims
- primary, per address, for this protocol only

**FCFS** follows §5.6. A config inscription is not a second handle.

---

## 10. HTTP (dogex)

| Method | Path |
| --- | --- |
| GET | `/api/at/status` |
| GET | `/api/at/list?offset=&limit=&len=&q=&emoji=` |
| GET | `/api/at/recent?offset=&limit=` |
| GET | `/api/at/name/:handle` |
| GET | `/api/at/name/:handle/claims` |
| GET | `/api/at/address/:address` |
| GET | `/api/at/primary/:address` |
| GET | `/api/at/resolve/:handle` |
| GET | `/api/at/name/:handle/history` |
| GET | `/api/at/stats` |

`history` lists what happened to one handle, oldest first: `registered`, `config`, `primary`, `moved` (with `from` and `to`), and `displaced`. `stats` summarizes the index: totals, holders, length and kind breakdowns, registrations per day, top holders, and how far the history scan has reached. Neither is consensus. Both are reads of the same state.

`:handle` accepts `@jon`, `jon`, and percent-encoded `%40jon`. Response `handle` is always the canonical form with `@`.

`resolve` is the wallet call. It returns `ok` or `available`. When `ok`, it includes `owner`, `payTo` (`address` record or owner), `inscriptionId`, and `status`. It does not include a Ð𝕏 address.

---

## 11. Product

**doginals.lol/handles** is the mint page. The body inscribed is the handle and nothing else. The page may mint before this index has replayed history. It MUST say that an earlier exact inscription can still win.

- `/handles` — claim one or more handles
- `/handles/@jon` — same page, handle filled in (`@` may be `%40`)
- Mint uses `signInscriptionTxs` (P2SH commit → reveal) and broadcasts through command.dog

`/names` stays DNS. A query with a dot is a domain. A handle is not a `.doge` search hit.

**Wow** shows held handles next to `.doge` names once `/api/at/resolve` has history. Until that replay, a wallet that already pays a Ð𝕏 bind keeps calling that destination the X bind.

A marketplace lists the register inscription the way it lists any Doginal. It MUST show the canonical handle from this index. A missed-claim inscription MUST be labeled as a duplicate, not as the handle. There is no separate handle order type.

---

## 12. Security

- FCFS is economic. There is no UDRP and no staff undo.
- A classic reveal can be copied out of the mempool. Use a committed reveal and let the commit confirm (§5.6).
- The classic redeem lets a relayer swap pushes. The committed redeem does not, and from block 6,550,000 records need it (§5.3).
- Whoever can spend the output owns the handle.
- `url` can phish. A gateway MUST show the destination and let the visitor continue (DNS §7.3).
- This spec does not check X, so a squatter can hold `@jon` while someone else has the X account. Wallets MUST NOT merge those two facts into one checkmark.

---

## 13. Examples

See [`examples/`](examples/) and [`vectors/conformance.json`](vectors/conformance.json).

Plain mint:

```text
@jon
```

JSON mint:

```json
{"p":"at","op":"reg","name":"jon"}
```

That JSON registers `@jon`. It does not register `jon.doge`.

Not a mint:

```text
AT1|reg|@jon|D6jAsjkrEUmi6YPZF29D4vHouqNvThX6Dn
```

---

## 14. Conformance

An implementation is conformant when:

1. The plain-text and JSON vectors in `vectors/conformance.json` parse as specified.
2. A DNS body and a Ð𝕏 body produce no @ row.
3. Two registers of `@jon` leave one owner, and the other is a missed claim, ordered by §5.6.
4. Spending the register output changes the owner without a protocol opcode.
5. `/api/at/resolve/@jon` never returns a Ð𝕏 pay-to.
6. A handle that moves to a different owner has no records until that owner writes a config.
7. A replay from block 4,600,000 and a live indexer agree on every winner, including committed reveals inside the window (§5.6).
8. `"p":"@"` and every other non-`at` marker produce no row.

---

## 15. Changelog

- **2026-12-26, no rule change.** The records rules shared with DNS owe a good deal to others, above all Sats Names and the ARCADE team: a site of many pages, and checking a record by the key that signed it. DNS §17 says which part came from where.

- **v1.8 (2026-12-25).** Follows DNS v1.9 in what the two share. From block **6,550,000** records need the committed lock, because the older one lets anybody who passes a config on change the pay-to in it. One place in a transaction can hold a handle. How a handle moves, when it is safe to sell, and how a body is read are DNS §5.4, §5.7 and §5.2. The rules for handles in §6 are unchanged, and the content type is still not looked at.

- **v1.7 (2026-12-25).** Records follow DNS v1.8. `address` and `addresses` need a correct checksum, so a mistyped pay-to is ignored instead of taking payments nobody can spend. The order of aliases is written down. The example address here was itself mistyped, and is fixed. Handles, owners and primaries are unchanged. Handles need no look key: §6 strips variation selectors and rejects combining marks.

- **v1.6 (2026-12-24).** §7: what a handle opens is DNS v1.6 §7.3, which gives `cname` a defined meaning. Handles, owners and records are unchanged.

- **v1.5.1 (2026-12-24).** Clarifies §5: a body finished by a later transaction does not count, the same as DNS v1.5.1 §5.0. “One push-only reveal” already said so; now it says what an indexer does. Another tool can add its own keys or a site to a handle as DNS §7.2 describes, with `"p":"at"`.

- **v1.5 (2026-12-24).** Configs, primaries and the records in a JSON register count only when the holder’s own key signed the reveal (DNS §5.8). A config or JSON register may carry a `map` and be a site of many pages (DNS §7.1). Every handle and owner is unchanged; a primary that the holder did not sign no longer counts.

- **v1.4 (2026-12-14).** Records gain `banner` and `featured` (DNS v1.4 §7). Records only: every handle, owner and primary is unchanged.
- **v1.3 (2026-12-11).** Final. Nothing in §6 is left open: case stays exact (item 1), a handle confirmed by block 6,494,599 keeps its v1.2 judgment (item 9), and the lookalike table is shared with DNS.  §6 hardens what v1.2 opened, and keeps the doge in it. Rejected: characters that draw nothing (the Hangul fillers and every `Default_Ignorable_Code_Point`), unassigned and private-use code points, and a handle that mixes scripts outside one set (item 7: Latin with Cyrillic or Greek is out, so `@jоn` with a Cyrillic `о` is not a second `@jon`). Latin with Han, Hiragana, Katakana, Bopomofo or Hangul stays in, so `@jo犬n`, `@犬かぼす` and `@김jon` are handles. A ZWJ picture or a subdivision flag must be on the Unicode 18.0 RGI list, so `@👨‍💻` and `@🏴󠁧󠁢󠁷󠁬󠁳󠁿` stay and an invented `@🐕‍🍕` is out. The `confusable` label is defined (item 8) and an emoji, digit or underscore can no longer clear it. Unchanged: every v1.1 handle, including any pair of regional indicators, plain emoji, `a-z0-9_`, and the case rules. Emoji, currency signs, other scripts, `Ð`, and 15 characters stay.
- **v1.2 (2026-11-25).** §6 admits any letters, mixed in any order, so `@かぼす`, `@Ðoge`, `@犬jon`, `@jo犬n`, and `@jon犬` are handles. `@Ðoge` is not `@doge`. Non-ASCII numbers are not folded onto `0-9`. Currency signs (`@$`, `@₿`, `@₿itcoin`) are characters. A ZWJ sequence, a skin-tone emoji, a keycap, and a subdivision flag each count as one character. `@👨‍💻` is not `@👨`. `@👍🏽` is not `@👍`. `@0⃣` is not `@0`. `@🏴󠁧󠁢󠁷󠁬󠁳󠁿` is not `@🏴`. A combining mark is not a second spelling of a precomposed letter. A lookalike is a different handle, not a rejected one. No v1.1 handle changes its canonical form or its winner.
- **v1.1 (2026-11-24).** §0 settles the marker: plain `@jon` preferred, JSON `p:"at"` valid, `p:"@"` not a marker. Content type is never consulted. Duplicate JSON keys take the last value. Records reset when the owner changes. A burned handle has no pay-to. Replays MUST rank with the commit-first key and honor bitwork. Added §7.1 (many addresses), `/history`, and `/stats`.
- **v1 (2026-11-24).** First public text.
